import { FOREX_PAIRS, type ForexPair, forexPipSize } from './forexResearchBlueprint';
export const NEWS_RESEARCH_POLICY=Object.freeze({release:'NOT_RELEASED',publicationAllowed:false,executionAllowed:false,brokerConnectionAllowed:false} as const);
export const NEWS_EVENT_TYPES=['CPI_MM','CORE_CPI_MM','CPI_YY','CORE_CPI_YY','NFP','UNEMPLOYMENT_RATE','RATE_DECISION','PCE','GDP','PMI','CENTRAL_BANK_SPEECH'] as const;
type EventType=typeof NEWS_EVENT_TYPES[number];
type Bias='BULLISH'|'BEARISH'|'NEUTRAL';
export interface ScheduledNews {
 readonly id:string;readonly currency:string;readonly type:EventType;readonly referencePeriod:string;
 readonly scheduledAtMs:number;readonly snapshotAtMs:number;readonly consensus:number;readonly unit:'PERCENTAGE_POINTS'|'THOUSANDS'|'INDEX_POINTS';
 readonly impact:'HIGH';readonly source:'LICENSED_CALENDAR';
}
export interface ReleasedNews {
 readonly eventId:string;readonly currency:string;readonly type:EventType;readonly referencePeriod:string;
 readonly unit:ScheduledNews['unit'];readonly actual:number;readonly releasedAtMs:number;readonly receivedAtMs:number;
 readonly source:'OFFICIAL_RELEASE';readonly vintage:'FIRST_RELEASE';
}
const time=(v:number)=>Number.isSafeInteger(v)&&v>0;
const id=(v:string)=>typeof v==='string'&&/^[A-Za-z0-9_.:-]{1,128}$/.test(v);
const supportedInflation=(t:EventType)=>['CPI_MM','CORE_CPI_MM','CPI_YY','CORE_CPI_YY'].includes(t);
const result=(bias:Bias,reason:string)=>({bias,reason,status:'OFFLINE_UNCALIBRATED_RESEARCH' as const,publicationAllowed:false as const,executionAllowed:false as const});
function validSchedule(pair:ForexPair,e:ScheduledNews){
 return FOREX_PAIRS.includes(pair)&&Boolean(e)&&id(e.id)&&id(e.referencePeriod)&&pair.split('/').includes(e.currency)&&NEWS_EVENT_TYPES.includes(e.type)&&e.impact==='HIGH'&&e.source==='LICENSED_CALENDAR'&&time(e.snapshotAtMs)&&time(e.scheduledAtMs)&&e.snapshotAtMs<e.scheduledAtMs&&Number.isFinite(e.consensus);
}
const orient=(pair:ForexPair,currency:string,strong:boolean):Bias=>(pair.split('/')[0]===currency)===strong?'BULLISH':'BEARISH';
/** Conditional scenarios only; no actual value, probability or candle direction is forecast.
 * Restrict directional hypotheses to CPI with an explicit policy-sensitive regime.
 * All other events require a separately calibrated model. */
export function prepareNewsScenarios(pair:ForexPair,e:ScheduledNews,asOfMs:number,regime:'INFLATION_SENSITIVE'|'UNCERTAIN'){
 if(!validSchedule(pair,e)||!time(asOfMs)||e.snapshotAtMs>asOfMs||asOfMs>=e.scheduledAtMs||e.scheduledAtMs-asOfMs>86400000||asOfMs-e.snapshotAtMs>3600000)return {...result('NEUTRAL','PRE_RELEASE_SNAPSHOT_UNAVAILABLE'),scenarios:[]};
 if(!supportedInflation(e.type)||e.unit!=='PERCENTAGE_POINTS'||regime!=='INFLATION_SENSITIVE')return {...result('NEUTRAL','REGIME_OR_EVENT_MODEL_REQUIRED'),scenarios:[]};
 return {...result('NEUTRAL','CONDITIONAL_SCENARIOS_ONLY'),scenarios:[
 {condition:'ABOVE_CONSENSUS',conditionalBias:orient(pair,e.currency,true)},
 {condition:'AT_CONSENSUS',conditionalBias:'NEUTRAL' as const},
 {condition:'BELOW_CONSENSUS',conditionalBias:orient(pair,e.currency,false)},
 ]};
}
/** Headline and core reports from the same release group must agree before
 * any directional hypothesis. Caller-supplied evidence is not authenticated.
 * No release is usable before its receipt timestamp. */
export function assessCpiReleasePair(pair:ForexPair,headline:ScheduledNews,core:ScheduledNews,a:ReleasedNews,b:ReleasedNews,nowMs:number,regime:'INFLATION_SENSITIVE'|'UNCERTAIN',otherConflictingNews:boolean){
 const deny=(reason:string)=>result('NEUTRAL',reason);
 if(!validSchedule(pair,headline)||!validSchedule(pair,core)||!time(nowMs)||regime!=='INFLATION_SENSITIVE'||otherConflictingNews!==false)return deny('CONTEXT_UNAVAILABLE');
 if(headline.currency!==core.currency||headline.referencePeriod!==core.referencePeriod||headline.scheduledAtMs!==core.scheduledAtMs||headline.id===core.id||!((headline.type==='CPI_MM'&&core.type==='CORE_CPI_MM')||(headline.type==='CPI_YY'&&core.type==='CORE_CPI_YY'))||headline.unit!=='PERCENTAGE_POINTS'||core.unit!==headline.unit)return deny('INCOMPATIBLE_RELEASE_GROUP');
 const match=(e:ScheduledNews,r:ReleasedNews)=>Boolean(r)&&r.eventId===e.id&&r.currency===e.currency&&r.type===e.type&&r.referencePeriod===e.referencePeriod&&r.unit===e.unit&&r.source==='OFFICIAL_RELEASE'&&r.vintage==='FIRST_RELEASE'&&Number.isFinite(r.actual)&&time(r.releasedAtMs)&&time(r.receivedAtMs)&&e.scheduledAtMs<=r.releasedAtMs&&r.releasedAtMs<=r.receivedAtMs&&r.receivedAtMs<=nowMs&&nowMs-r.releasedAtMs<=300000&&e.scheduledAtMs-e.snapshotAtMs<=3600000;
 if(!match(headline,a)||!match(core,b)||a.releasedAtMs!==b.releasedAtMs)return deny('FIRST_RELEASE_EVIDENCE_REQUIRED');
 const x=a.actual-headline.consensus,y=b.actual-core.consensus;
 // 0.1 percentage-point prototype threshold with floating tolerance.
 if(x>=0.1-1e-9&&y>=0.1-1e-9)return result(orient(pair,headline.currency,true),'ALIGNED_HOT_INFLATION_HYPOTHESIS');
 if(x<=-0.1+1e-9&&y<=-0.1+1e-9)return result(orient(pair,headline.currency,false),'ALIGNED_COOL_INFLATION_HYPOTHESIS');
 return deny('MIXED_OR_SMALL_SURPRISE');
}
/** Post-event measurement, never a forecast: use observations from exact
 * release-relative windows; a delayed first sample cannot become pre-news. */
export function measureNewsReaction(pair:ForexPair,releasedAtMs:number,before:{atMs:number;mid:number},after:{atMs:number;mid:number},asOfMs:number,horizonMs:60000|300000|900000){
 if(!FOREX_PAIRS.includes(pair)||!before||!after||![releasedAtMs,asOfMs,before.atMs,after.atMs].every(time)||![60000,300000,900000].includes(horizonMs)||before.atMs>=releasedAtMs||releasedAtMs-before.atMs>5000||after.atMs!==releasedAtMs+horizonMs||after.atMs>asOfMs||![before.mid,after.mid].every(x=>Number.isFinite(x)&&x>0))return {ok:false as const,reason:'OBSERVATION_WINDOW_UNAVAILABLE'};
 const movePips=(after.mid-before.mid)/forexPipSize(pair);
 if(!Number.isFinite(movePips))return {ok:false as const,reason:'INVALID_MOVE'};
 return {ok:true as const,movePips,status:'OBSERVED_REACTION_ONLY' as const,publicationAllowed:false as const,executionAllowed:false as const};
}
