import {FOREX_PAIRS,forexPipSize} from './forexResearchBlueprint';
import {runNewsHistoricalStudy,type NewsHistoricalEvent,type NewsStudyConfig} from './forexNewsHistoricalStudy';
export interface ExpectedCpiEvent {
 readonly eventId:string;readonly scheduledAtMs:number;readonly releasedAtMs:number;
}
const validTime=(n:number)=>Number.isSafeInteger(n)&&n>0;
const validId=(s:string)=>typeof s==='string'&&/^[A-Za-z0-9_.:-]{1,128}$/.test(s);
const deny=(reason:string)=>({ok:false as const,reason,publicationAllowed:false as const,executionAllowed:false as const});
/** Compare observations to an independently assembled event inventory.
 * Inventory authenticity/completeness must be established outside this function.
 * A missing event is counted, not silently removed from the denominator. */
export function auditNewsStudyCoverage(rows:readonly NewsHistoricalEvent[],expected:readonly ExpectedCpiEvent[],cfg:NewsStudyConfig){
 if(!cfg||!FOREX_PAIRS.includes(cfg.pair)||![cfg.trainUntilMs,cfg.calibrationUntilMs,cfg.testUntilMs].every(validTime)||!(cfg.trainUntilMs<cfg.calibrationUntilMs&&cfg.calibrationUntilMs<cfg.testUntilMs)||expected.length===0||expected.length>100000||rows.length>100000)return deny('INVALID_COVERAGE_SCOPE');
 const inventory=new Map<string,ExpectedCpiEvent>(),releaseTimes=new Set<number>();
 const parts=Array.from({length:3},()=>({expected:0,observed:0,missing:0}));
 const partition=(t:number)=>t<cfg.trainUntilMs?0:t<cfg.calibrationUntilMs?1:2;
 for(const e of expected){
  if(!e||!validId(e.eventId)||inventory.has(e.eventId)||!validTime(e.scheduledAtMs)||!validTime(e.releasedAtMs)||e.scheduledAtMs>e.releasedAtMs||e.releasedAtMs>=cfg.testUntilMs||releaseTimes.has(e.releasedAtMs))return deny('INVALID_EXPECTED_EVENT');
  inventory.set(e.eventId,e);releaseTimes.add(e.releasedAtMs);parts[partition(e.releasedAtMs)].expected++;
 }
 const seen=new Set<string>();
 for(const row of rows){
  if(!row||seen.has(row.eventId)||row.pair!==cfg.pair||row.eventType!=='CPI_MM'||row.horizonMs!==cfg.horizonMs)return deny('INVALID_OBSERVED_EVENT');
  const e=inventory.get(row.eventId);
  if(!e||e.scheduledAtMs!==row.scheduledAtMs||e.releasedAtMs!==row.releasedAtMs)return deny('INVENTORY_MISMATCH');
  seen.add(row.eventId);parts[partition(e.releasedAtMs)].observed++;
 }
 for(const p of parts)p.missing=p.expected-p.observed;
 const missing=inventory.size-seen.size;
 return {ok:true as const,status:'UNVERIFIED_INVENTORY_COMPARISON' as const,expected:inventory.size,observed:seen.size,missing,coverage:seen.size/inventory.size,partitions:parts,complete:missing===0&&parts.every(p=>p.expected>0),publicationAllowed:false as const,executionAllowed:false as const};
}
/** Spread diagnostics use held-out quote endpoints, not executable returns.
 * No assumptions about fills, slippage or strategy profits. */
export function summarizeNewsSpreadSensitivity(rows:readonly NewsHistoricalEvent[],cfg:NewsStudyConfig){
 const study=runNewsHistoricalStudy(rows,cfg);
 if(!study.ok)return deny(study.reason);
 const heldOut=rows.filter(r=>r.releasedAtMs>=cfg.calibrationUntilMs);
 const pip=forexPipSize(cfg.pair);
 let beforeTotal=0,afterTotal=0,upMid=0,downMid=0,upBeyondSpread=0,downBeyondSpread=0;
 for(const r of heldOut){
  const before=(r.before.ask-r.before.bid)/pip,after=(r.after.ask-r.after.bid)/pip;
  const move=(r.after.bid+(r.after.ask-r.after.bid)/2-r.before.bid-(r.before.ask-r.before.bid)/2)/pip;
  if(![before,after,move].every(Number.isFinite))return deny('INVALID_SPREAD_DIAGNOSTIC');
  beforeTotal+=before;afterTotal+=after;
  if(move>cfg.flatPips){upMid++;if((r.after.bid-r.before.ask)/pip>cfg.flatPips)upBeyondSpread++;}
  if(move< -cfg.flatPips){downMid++;if((r.before.bid-r.after.ask)/pip>cfg.flatPips)downBeyondSpread++;}
 }
 if(!Number.isFinite(beforeTotal)||!Number.isFinite(afterTotal))return deny('INVALID_SPREAD_DIAGNOSTIC');
 return {ok:true as const,status:'OFFLINE_QUOTE_ENDPOINT_DIAGNOSTIC' as const,provenance:study.provenance,testEvents:heldOut.length,meanBeforeSpreadPips:beforeTotal/heldOut.length,meanAfterSpreadPips:afterTotal/heldOut.length,upMid,downMid,upBeyondSpread,downBeyondSpread,publicationAllowed:false as const,executionAllowed:false as const};
}
