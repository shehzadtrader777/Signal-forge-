import {auditNewsStudyCoverage,summarizeNewsSpreadSensitivity,type ExpectedCpiEvent} from './forexNewsStudyDiagnostics';
import {runNewsHistoricalStudy,type NewsHistoricalEvent,type NewsStudyConfig} from './forexNewsHistoricalStudy';
/** Strict offline envelope. Never trust a caller-supplied provenance label as
 * independent provider evidence; no credentials, publication or network. */
const record=(x:unknown):x is Record<string,unknown>=>typeof x==='object'&&x!==null&&!Array.isArray(x);
const keys=(x:Record<string,unknown>,expected:readonly string[])=>Object.keys(x).length===expected.length&&expected.every(k=>Object.hasOwn(x,k));
const envelopeKeys=['schemaVersion','config','events'] as const;
const envelopeV2Keys=['schemaVersion','config','events','expectedEvents'] as const;
const expectedKeys=['eventId','scheduledAtMs','releasedAtMs'] as const;
const configKeys=['pair','horizonMs','trainUntilMs','calibrationUntilMs','testUntilMs','minTrain','minCalibration','minTest','minBucket','flatPips'] as const;
const eventKeys=['eventId','pair','eventType','scheduledAtMs','releasedAtMs','featureAsOfMs','featureReceivedAtMs','feature','featureEvidenceId','featureModelFitThroughMs','horizonMs','before','after','quoteSource','provenance'] as const;
const quoteKeys=['atMs','receivedAtMs','bid','ask'] as const;
const refuse=(reason:string)=>({ok:false as const,reason,publicationAllowed:false as const,executionAllowed:false as const});
export function evaluateOfflineNewsEnvelope(value:unknown){
 if(!record(value)||!((value.schemaVersion===1&&keys(value,envelopeKeys))||(value.schemaVersion===2&&keys(value,envelopeV2Keys)))||!record(value.config)||!keys(value.config,configKeys)||!Array.isArray(value.events)||value.events.length>100000)return refuse('INVALID_ENVELOPE');
 if(typeof value.config.pair!=='string'||configKeys.filter(k=>k!=='pair').some(k=>typeof (value.config as Record<string,unknown>)[k]!=='number'))return refuse('INVALID_CONFIG_TYPES');
 for(const row of value.events){
  if(!record(row)||!keys(row,eventKeys)||!record(row.before)||!record(row.after)||!keys(row.before,quoteKeys)||!keys(row.after,quoteKeys))return refuse('INVALID_EVENT_SHAPE');
  for(const k of ['eventId','pair','eventType','feature','featureEvidenceId','quoteSource','provenance'])if(typeof row[k]!=='string')return refuse('INVALID_EVENT_TYPES');
  for(const k of ['scheduledAtMs','releasedAtMs','featureAsOfMs','featureReceivedAtMs','featureModelFitThroughMs','horizonMs'])if(typeof row[k]!=='number')return refuse('INVALID_EVENT_TYPES');
  if(quoteKeys.some(k=>typeof (row.before as Record<string,unknown>)[k]!=='number'||typeof (row.after as Record<string,unknown>)[k]!=='number'))return refuse('INVALID_QUOTE_TYPES');
 }
 const rows=value.events as NewsHistoricalEvent[],cfg=value.config as unknown as NewsStudyConfig;
 // Legacy v1 remains a fixture/diagnostic path only, not a coverage report.
 if(value.schemaVersion===1){
  if(rows.some(r=>r.provenance!=='SYNTHETIC_FIXTURE'))return refuse('HISTORICAL_INVENTORY_REQUIRED');
  const result=runNewsHistoricalStudy(rows,cfg);
  return {...result,reportVersion:1 as const,coverageStatus:'NOT_ASSESSED' as const};
 }
 if(!Array.isArray(value.expectedEvents)||!value.expectedEvents.length||value.expectedEvents.length>100000)return refuse('INVALID_EXPECTED_INVENTORY');
 for(const e of value.expectedEvents){
  if(!record(e)||!keys(e,expectedKeys)||typeof e.eventId!=='string'||typeof e.scheduledAtMs!=='number'||typeof e.releasedAtMs!=='number')return refuse('INVALID_EXPECTED_EVENT_SHAPE');
 }
 const coverage=auditNewsStudyCoverage(rows,value.expectedEvents as ExpectedCpiEvent[],cfg);
 if(!coverage.ok)return {...refuse(coverage.reason),reportVersion:2 as const};
 // Never calculate/report model performance on a known incomplete inventory.
 if(!coverage.complete)return {...refuse('INCOMPLETE_EVENT_COVERAGE'),reportVersion:2 as const,coverage};
 const study=runNewsHistoricalStudy(rows,cfg);
 if(!study.ok)return {...refuse(study.reason),reportVersion:2 as const,coverage};
 const spreads=summarizeNewsSpreadSensitivity(rows,cfg);
 if(!spreads.ok)return {...refuse(spreads.reason),reportVersion:2 as const,coverage};
 return {...study,reportVersion:2 as const,coverage,spreads,independentEvidenceVerified:false as const};
}
