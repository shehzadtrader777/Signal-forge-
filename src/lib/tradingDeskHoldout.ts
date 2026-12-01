import {WATCH_INTERVALS,WATCH_INTERVAL_MS,inspectScalpCandles,combineScalpObservations,type ScalpInterval,type ScalpPattern} from './scalpResearch';
/** Fixed-rule, offline holdout diagnostic. Archived raw exchange candles and
 * supplied receipt times are NOT independently authenticated. Never use results
 * as fills, PnL, publication approval, or proof of predictive skill. */
export interface WatchStudySample{
 readonly closeAtMs:number;
 readonly observedAtMs:number;
 readonly binanceWindow:unknown;
 readonly bybitWindow:unknown;
 readonly outcomeObservedAtMs:number;
 readonly binanceOutcomeWindow:unknown;
 readonly bybitOutcomeWindow:unknown;
}
export interface WatchStudyPlan{
 readonly symbol:'BTCUSDT'|'ETHUSDT'|'SOLUSDT'|'BNBUSDT'|'XRPUSDT';
 readonly interval:ScalpInterval;
 readonly holdoutStartMs:number;
 readonly holdoutEndMs:number;
 readonly minSamples:number;
 readonly frictionBps:number;
 readonly provenance:'SYNTHETIC_FIXTURE'|'UNVERIFIED_HISTORICAL';
}
const reject=(reason:string)=>({ok:false as const,reason,publicationAllowed:false as const,executionAllowed:false as const});
const time=(x:number)=>Number.isSafeInteger(x)&&x>0;
type Counts={observed:number;agreement:number;opposite:number;insideFrictionBand:number;venueOutcomeDisagreement:number};
const counts=():Counts=>({observed:0,agreement:0,opposite:0,insideFrictionBand:0,venueOutcomeDisagreement:0});
const side=(p:ScalpPattern)=>p==='NEAR_UPPER'||p==='CLOSED_ABOVE'?1:p==='NEAR_LOWER'||p==='CLOSED_BELOW'?-1:0;
/** Reject revisions of already closed OHLC/quote-volume observations within
 * the supplied archive. This checks consistency, not source authenticity. */
function consistentWindow(raw:unknown,venue:'BINANCE'|'BYBIT',asOf:number,width:number,seen:Map<number,string>):boolean{
 if(!Array.isArray(raw))return false;
 for(const row of raw){
  if(!Array.isArray(row))return false;
  const start=Number(row[0]);if(start+width>asOf)continue;
  const signature=JSON.stringify([1,2,3,4,venue==='BINANCE'?7:6].map(i=>Number(row[i])));
  const prior=seen.get(start);
  if(prior!==undefined&&prior!==signature)return false;
  seen.set(start,signature);
 }
 return true;
}
export function evaluateTradingDeskHoldout(samples:readonly WatchStudySample[],plan:WatchStudyPlan){
 if(!plan||!['BTCUSDT','ETHUSDT','SOLUSDT','BNBUSDT','XRPUSDT'].includes(plan.symbol)||!WATCH_INTERVALS.includes(plan.interval)||!time(plan.holdoutStartMs)||!time(plan.holdoutEndMs)||plan.holdoutStartMs>=plan.holdoutEndMs||!Number.isSafeInteger(plan.minSamples)||plan.minSamples<1||!Number.isFinite(plan.frictionBps)||plan.frictionBps<0||plan.frictionBps>500||!['SYNTHETIC_FIXTURE','UNVERIFIED_HISTORICAL'].includes(plan.provenance)||!Array.isArray(samples)||samples.length>10000)return reject('INVALID_PLAN');
 const width=WATCH_INTERVAL_MS[plan.interval],expected=(plan.holdoutEndMs-plan.holdoutStartMs)/width-1;
 if(plan.holdoutStartMs%width!==0||plan.holdoutEndMs%width!==0||!Number.isSafeInteger(expected)||expected<plan.minSamples||expected!==samples.length)return reject('INCOMPLETE_HOLDOUT');
 const near=counts(),closed=counts();let abstained=0;
 const seenBinance=new Map<number,string>(),seenBybit=new Map<number,string>();
 for(let i=0;i<samples.length;i++){
  const s=samples[i],t=plan.holdoutStartMs+i*width;
  if(!s||s.closeAtMs!==t||!time(s.observedAtMs)||s.observedAtMs<t||s.observedAtMs-t>10000||s.observedAtMs>=t+width||!time(s.outcomeObservedAtMs)||s.outcomeObservedAtMs<t+width||s.outcomeObservedAtMs-(t+width)>10000||s.outcomeObservedAtMs>=plan.holdoutEndMs)return reject('INVALID_OR_MISSING_SAMPLE_TIMELINE');
  const a=inspectScalpCandles('BINANCE',plan.interval,s.binanceWindow,s.observedAtMs),b=inspectScalpCandles('BYBIT',plan.interval,s.bybitWindow,s.observedAtMs);
  const afterA=inspectScalpCandles('BINANCE',plan.interval,s.binanceOutcomeWindow,s.outcomeObservedAtMs),afterB=inspectScalpCandles('BYBIT',plan.interval,s.bybitOutcomeWindow,s.outcomeObservedAtMs);
  if(!a||!b||!afterA||!afterB||a.closedAtMs!==t||b.closedAtMs!==t||afterA.closedAtMs!==t+width||afterB.closedAtMs!==t+width)return reject('INVALID_CANDLE_WINDOW');
  if(!consistentWindow(s.binanceWindow,'BINANCE',s.observedAtMs,width,seenBinance)||!consistentWindow(s.bybitWindow,'BYBIT',s.observedAtMs,width,seenBybit)||!consistentWindow(s.binanceOutcomeWindow,'BINANCE',s.outcomeObservedAtMs,width,seenBinance)||!consistentWindow(s.bybitOutcomeWindow,'BYBIT',s.outcomeObservedAtMs,width,seenBybit))return reject('INCONSISTENT_CLOSED_CANDLE_HISTORY');
  const observed=combineScalpObservations(plan.interval,a,b),direction=side(observed.pattern);
  if(!direction){abstained++;continue;}
  const target=observed.status==='WATCH_ONLY'?near:closed;target.observed++;
  const moves=[(afterA.lastClose/a.lastClose-1)*10000*direction,(afterB.lastClose/b.lastClose-1)*10000*direction];
  if(!moves.every(Number.isFinite))return reject('INVALID_OUTCOME');
  if(moves.every(x=>x>plan.frictionBps))target.agreement++;
  else if(moves.every(x=>x< -plan.frictionBps))target.opposite++;
  else if(moves.every(x=>Math.abs(x)<=plan.frictionBps))target.insideFrictionBand++;
  else target.venueOutcomeDisagreement++;
 }
 return {ok:true as const,status:'OFFLINE_FIXED_RULE_HOLDOUT' as const,provenance:plan.provenance,samples:samples.length,abstained,near,closed,frictionBps:plan.frictionBps,independentEvidenceVerified:false as const,publicationAllowed:false as const,executionAllowed:false as const};
}
