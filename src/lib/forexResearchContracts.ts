import { FOREX_PAIRS, FOREX_TIMEFRAMES, FOREX_STRATEGIES, forexPipSize, type ForexPair } from './forexResearchBlueprint';
type Timeframe=typeof FOREX_TIMEFRAMES[number];
type Strategy=typeof FOREX_STRATEGIES[number]['id'];
export type ForexSession='ASIA'|'LONDON'|'NEW_YORK'|'LONDON_NEW_YORK_OVERLAP'|'OTHER';
export interface ForexCandle {
 readonly pair:ForexPair; readonly timeframe:Timeframe; readonly provider:'MASSIVE'|'TWELVE_DATA';
 readonly basis:'MID'|'BID'|'ASK'; readonly openedAtMs:number; readonly closedAtMs:number;
 readonly receivedAtMs:number; readonly open:number; readonly high:number; readonly low:number; readonly close:number;
 readonly complete:boolean; readonly synthetic:boolean;
}
const duration:Record<Timeframe,number>={'15m':900000,'1h':3600000,'4h':14400000,'1d':86400000};
const validTime=(x:number)=>Number.isSafeInteger(x)&&x>0;
const validPrice=(x:number)=>Number.isFinite(x)&&x>0;
/** Prototype uses UTC-aligned intraday candles only. Daily FX bar boundaries
 * depend on provider and session convention; never assume UTC daily alignment.
 * Reject gaps instead of silently filling weekends/holidays. */
export function validateForexIntradayWindow(rows:readonly ForexCandle[],pair:ForexPair,timeframe:Timeframe,asOfMs:number){
 const deny=(reason:string)=>({ok:false as const,reason});
 if(!FOREX_PAIRS.includes(pair)||!FOREX_TIMEFRAMES.includes(timeframe)||!validTime(asOfMs))return deny('INVALID_SCOPE');
 if(timeframe==='1d')return deny('DAILY_SESSION_CONVENTION_REQUIRED');
 if(rows.length<20||rows.length>10000)return deny('INVALID_WINDOW_LENGTH');
 const first=rows[0],width=duration[timeframe];
 if(!['MASSIVE','TWELVE_DATA'].includes(first.provider)||!['MID','BID','ASK'].includes(first.basis))return deny('INVALID_SOURCE');
 for(let i=0;i<rows.length;i++){
  const r=rows[i];
  if(r.pair!==pair||r.timeframe!==timeframe||r.provider!==first.provider||r.basis!==first.basis)return deny('MIXED_CANDLE_SCOPE');
  if(r.complete!==true||r.synthetic!==false||!validTime(r.openedAtMs)||!validTime(r.closedAtMs)||!validTime(r.receivedAtMs)||r.openedAtMs%width!==0||r.closedAtMs-r.openedAtMs!==width||r.receivedAtMs<r.closedAtMs||r.receivedAtMs>asOfMs)return deny('UNVERIFIED_CANDLE_TIME');
  if(![r.open,r.high,r.low,r.close].every(validPrice)||r.high<Math.max(r.open,r.close)||r.low>Math.min(r.open,r.close)||r.high<r.low)return deny('INVALID_OHLC');
  if(i>0&&rows[i-1].closedAtMs!==r.openedAtMs)return deny('CANDLE_GAP_OR_DUPLICATE');
 }
 if(asOfMs-rows[rows.length-1].closedAtMs>=width)return deny('STALE_WINDOW');
 return {ok:true as const,reason:'STRUCTURAL_VALIDATION_ONLY',count:rows.length};
}

export interface ForexResearchSignalDraft {
 readonly market:'FOREX'; readonly signalId:string; readonly pair:ForexPair; readonly timeframe:Timeframe;
 readonly strategy:Strategy; readonly strategyVersion:string; readonly issuedAtMs:number; readonly expiresAtMs:number;
 readonly observationAtMs:number; readonly session:ForexSession; readonly direction:'BUY'|'SELL';
 readonly indicativeEntry:number; readonly invalidation:number; readonly target:number;
 readonly evidenceRefs:readonly string[];
}
/** Checks only shape and internal consistency. Not an authenticated
 * evidence verifier, strategy result, calibrated confidence or publication gate. */
export function assessForexSignalDraft(s:ForexResearchSignalDraft,nowMs:number){
 const deny=(reason:string)=>({valid:false,reason,publicationAllowed:false as const,executionAllowed:false as const});
 const id=(v:string)=>typeof v==='string'&&/^[A-Za-z0-9_.:-]{1,128}$/.test(v);
 if(!s||s.market!=='FOREX'||!FOREX_PAIRS.includes(s.pair)||!FOREX_TIMEFRAMES.includes(s.timeframe)||!FOREX_STRATEGIES.some(x=>x.id===s.strategy)||!id(s.signalId)||!id(s.strategyVersion))return deny('INVALID_SIGNAL_SCOPE');
 if(!['ASIA','LONDON','NEW_YORK','LONDON_NEW_YORK_OVERLAP','OTHER'].includes(s.session))return deny('INVALID_SESSION');
 if(!validTime(nowMs)||!validTime(s.observationAtMs)||!validTime(s.issuedAtMs)||!validTime(s.expiresAtMs)||s.observationAtMs>s.issuedAtMs||s.issuedAtMs>nowMs||s.expiresAtMs<=nowMs||s.expiresAtMs-s.issuedAtMs>7*86400000)return deny('INVALID_SIGNAL_TIME');
 if(!Array.isArray(s.evidenceRefs)||s.evidenceRefs.length<2||s.evidenceRefs.length>20||!s.evidenceRefs.every(id)||new Set(s.evidenceRefs).size!==s.evidenceRefs.length)return deny('INVALID_EVIDENCE_REFERENCES');
 if(![s.indicativeEntry,s.invalidation,s.target].every(validPrice))return deny('INVALID_LEVELS');
 if(s.direction==='BUY'&&!(s.invalidation<s.indicativeEntry&&s.indicativeEntry<s.target)||s.direction==='SELL'&&!(s.target<s.indicativeEntry&&s.indicativeEntry<s.invalidation)||!['BUY','SELL'].includes(s.direction))return deny('INVALID_DIRECTIONAL_LEVELS');
 const pip=forexPipSize(s.pair),riskPips=Math.abs(s.indicativeEntry-s.invalidation)/pip,rewardPips=Math.abs(s.target-s.indicativeEntry)/pip;
 if(!Number.isFinite(riskPips)||!Number.isFinite(rewardPips)||riskPips<1||rewardPips<1)return deny('INVALID_PIP_DISTANCE');
 return {valid:true,reason:'DRAFT_STRUCTURE_ONLY',riskPips,rewardPips,publicationAllowed:false as const,executionAllowed:false as const};
}
