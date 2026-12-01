import { FOREX_PAIRS, assessForexResearchQuotes, type ForexPair, type ForexObservation } from './forexResearchBlueprint';
import { validateForexIntradayWindow, type ForexCandle } from './forexResearchContracts';
type Bias='BULLISH'|'BEARISH'|'NEUTRAL';
type Strategy='SESSION_BREAKOUT'|'MACRO_DIVERGENCE'|'RELATIVE_STRENGTH';
const result=(strategy:Strategy,bias:Bias,reason:string)=>({strategy,bias,reason,status:'OFFLINE_UNCALIBRATED_RESEARCH' as const,publicationAllowed:false as const,executionAllowed:false as const});
const validTime=(v:number)=>Number.isSafeInteger(v)&&v>0;

/** The calendar window must come from a separately trusted session service.
 * No invented DST, holiday, or liquidity assumptions. */
export interface ForexSessionWindow {
 readonly rangeStartMs:number;readonly rangeEndMs:number;readonly activeUntilMs:number;
 readonly marketOpen:boolean;readonly eventBlackout:boolean;readonly calendarObservedAtMs:number;
}
export function evaluateSessionBreakout(pair:ForexPair,bars:readonly ForexCandle[],quotes:readonly ForexObservation[],window:ForexSessionWindow,nowMs:number){
 const out=(bias:Bias,reason:string)=>result('SESSION_BREAKOUT',bias,reason);
 if(!window||window.marketOpen!==true||window.eventBlackout!==false||![window.rangeStartMs,window.rangeEndMs,window.activeUntilMs,window.calendarObservedAtMs,nowMs].every(validTime)||window.calendarObservedAtMs>nowMs||nowMs-window.calendarObservedAtMs>60000||!(window.rangeStartMs<window.rangeEndMs&&window.rangeEndMs<nowMs&&nowMs<window.activeUntilMs))return out('NEUTRAL','SESSION_OR_CALENDAR_UNAVAILABLE');
 if(!assessForexResearchQuotes(pair,quotes,nowMs).researchEligible||!validateForexIntradayWindow(bars,pair,'15m',nowMs).ok||bars[0].basis!=='MID')return out('NEUTRAL','MARKET_EVIDENCE_UNAVAILABLE');
 const range=bars.filter(b=>b.openedAtMs>=window.rangeStartMs&&b.closedAtMs<=window.rangeEndMs);
 if(range.length<4||range[0].openedAtMs!==window.rangeStartMs||range[range.length-1].closedAtMs!==window.rangeEndMs)return out('NEUTRAL','INCOMPLETE_REFERENCE_RANGE');
 const last=bars[bars.length-1],prior=bars[bars.length-2];
 if(prior.openedAtMs<window.rangeEndMs)return out('NEUTRAL','BREAKOUT_CONFIRMATION_PENDING');
 const high=Math.max(...range.map(b=>b.high)),low=Math.min(...range.map(b=>b.low));
 if(prior.close>high&&last.close>high)return out('BULLISH','TWO_CLOSED_BARS_ABOVE_RANGE');
 if(prior.close<low&&last.close<low)return out('BEARISH','TWO_CLOSED_BARS_BELOW_RANGE');
 return out('NEUTRAL','NO_CONFIRMED_BREAKOUT');
}

type Currency=string;
export interface RateObservation {
 readonly currency:Currency;readonly source:'OFFICIAL_CENTRAL_BANK';
 readonly policyRatePct:number;readonly priorPolicyRatePct:number;
 readonly releasedAtMs:number;readonly receivedAtMs:number;readonly vintage:'AS_RELEASED';
}
/** A limited relative policy-rate-change hypothesis, not a full macro model.
 * Do not conflate policy rate with market yield or forecast. */
export function evaluateMacroDivergence(pair:ForexPair,observations:readonly RateObservation[],nowMs:number){
 const out=(bias:Bias,reason:string)=>result('MACRO_DIVERGENCE',bias,reason);
 if(!FOREX_PAIRS.includes(pair)||!validTime(nowMs))return out('NEUTRAL','INVALID_SCOPE');
 const latest=(currency:string)=>observations.filter(o=>o.currency===currency&&o.source==='OFFICIAL_CENTRAL_BANK'&&o.vintage==='AS_RELEASED'&&validTime(o.releasedAtMs)&&validTime(o.receivedAtMs)&&o.releasedAtMs<=o.receivedAtMs&&o.receivedAtMs<=nowMs&&nowMs-o.releasedAtMs<=45*86400000&&[o.policyRatePct,o.priorPolicyRatePct].every(v=>Number.isFinite(v)&&v>=-10&&v<=100)).sort((a,b)=>b.releasedAtMs-a.releasedAtMs);
 const [base,quote]=pair.split('/'),a=latest(base),b=latest(quote);
 if(!a.length||!b.length)return out('NEUTRAL','POINT_IN_TIME_POLICY_DATA_REQUIRED');
 const conflicted=(xs:RateObservation[])=>xs.some(x=>x.releasedAtMs===xs[0].releasedAtMs&&(x.policyRatePct!==xs[0].policyRatePct||x.priorPolicyRatePct!==xs[0].priorPolicyRatePct));
 if(conflicted(a)||conflicted(b))return out('NEUTRAL','CONFLICTING_POLICY_OBSERVATIONS');
 const differential=(a[0].policyRatePct-a[0].priorPolicyRatePct)-(b[0].policyRatePct-b[0].priorPolicyRatePct);
 if(differential>=0.25)return out('BULLISH','RELATIVE_POLICY_CHANGE_HYPOTHESIS');
 if(differential<=-0.25)return out('BEARISH','RELATIVE_POLICY_CHANGE_HYPOTHESIS');
 return out('NEUTRAL','NO_MATERIAL_POLICY_CHANGE_DIFFERENCE');
}

/** Compare both legs against the same third currency with aligned closed
 * windows. This is a cross-rate consistency proxy, not independent alpha. */
export function evaluateRelativeStrength(pair:ForexPair,common:string,baseBars:readonly ForexCandle[],quoteBars:readonly ForexCandle[],nowMs:number){
 const out=(bias:Bias,reason:string)=>result('RELATIVE_STRENGTH',bias,reason);
 if(!FOREX_PAIRS.includes(pair)||!validTime(nowMs))return out('NEUTRAL','INVALID_SCOPE');
 const [base,quote]=pair.split('/');
 if(common===base||common===quote||!baseBars.length||!quoteBars.length)return out('NEUTRAL','COMMON_CURRENCY_REQUIRED');
 const leg=(currency:string,rows:readonly ForexCandle[])=>{
  const p=rows[0].pair;
  if(p!==currency+'/'+common&&p!==common+'/'+currency)return null;
  if(!validateForexIntradayWindow(rows,p,'1h',nowMs).ok||rows[0].basis!=='MID')return null;
  const logReturn=Math.log(rows[rows.length-1].close/rows[0].open)*(p.startsWith(currency+'/')?1:-1);
  return Number.isFinite(logReturn)?logReturn:null;
 };
 if(baseBars.length!==quoteBars.length||baseBars[0].openedAtMs!==quoteBars[0].openedAtMs||baseBars[baseBars.length-1].closedAtMs!==quoteBars[quoteBars.length-1].closedAtMs||baseBars[0].provider!==quoteBars[0].provider)return out('NEUTRAL','CROSS_WINDOW_MISMATCH');
 const a=leg(base,baseBars),b=leg(quote,quoteBars);
 if(a===null||b===null)return out('NEUTRAL','CROSS_EVIDENCE_UNAVAILABLE');
 const differential=a-b;
 if(differential>0.002)return out('BULLISH','RELATIVE_CROSS_RETURN_HYPOTHESIS');
 if(differential< -0.002)return out('BEARISH','RELATIVE_CROSS_RETURN_HYPOTHESIS');
 return out('NEUTRAL','NO_MATERIAL_CROSS_DIFFERENCE');
}
