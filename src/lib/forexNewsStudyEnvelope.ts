import {runNewsHistoricalStudy,type NewsHistoricalEvent,type NewsStudyConfig} from './forexNewsHistoricalStudy';
/** Strict offline envelope. Never trust a caller-supplied provenance label as
 * independent provider evidence; no credentials, publication or network. */
const record=(x:unknown):x is Record<string,unknown>=>typeof x==='object'&&x!==null&&!Array.isArray(x);
const keys=(x:Record<string,unknown>,expected:readonly string[])=>Object.keys(x).length===expected.length&&expected.every(k=>Object.hasOwn(x,k));
const envelopeKeys=['schemaVersion','config','events'] as const;
const configKeys=['pair','horizonMs','trainUntilMs','calibrationUntilMs','testUntilMs','minTrain','minCalibration','minTest','minBucket','flatPips'] as const;
const eventKeys=['eventId','pair','eventType','scheduledAtMs','releasedAtMs','featureAsOfMs','featureReceivedAtMs','feature','featureEvidenceId','featureModelFitThroughMs','horizonMs','before','after','quoteSource','provenance'] as const;
const quoteKeys=['atMs','receivedAtMs','bid','ask'] as const;
const refuse=(reason:string)=>({ok:false as const,reason,publicationAllowed:false as const,executionAllowed:false as const});
export function evaluateOfflineNewsEnvelope(value:unknown){
 if(!record(value)||!keys(value,envelopeKeys)||value.schemaVersion!==1||!record(value.config)||!keys(value.config,configKeys)||!Array.isArray(value.events)||value.events.length>100000)return refuse('INVALID_ENVELOPE');
 if(typeof value.config.pair!=='string'||configKeys.filter(k=>k!=='pair').some(k=>typeof (value.config as Record<string,unknown>)[k]!=='number'))return refuse('INVALID_CONFIG_TYPES');
 for(const row of value.events){
  if(!record(row)||!keys(row,eventKeys)||!record(row.before)||!record(row.after)||!keys(row.before,quoteKeys)||!keys(row.after,quoteKeys))return refuse('INVALID_EVENT_SHAPE');
  for(const k of ['eventId','pair','eventType','feature','featureEvidenceId','quoteSource','provenance'])if(typeof row[k]!=='string')return refuse('INVALID_EVENT_TYPES');
  for(const k of ['scheduledAtMs','releasedAtMs','featureAsOfMs','featureReceivedAtMs','featureModelFitThroughMs','horizonMs'])if(typeof row[k]!=='number')return refuse('INVALID_EVENT_TYPES');
  if(quoteKeys.some(k=>typeof (row.before as Record<string,unknown>)[k]!=='number'||typeof (row.after as Record<string,unknown>)[k]!=='number'))return refuse('INVALID_QUOTE_TYPES');
 }
 const result=runNewsHistoricalStudy(value.events as NewsHistoricalEvent[],value.config as unknown as NewsStudyConfig);
 // Only aggregate output; never echo imported event records or raw provider quotes.
 return result;
}
