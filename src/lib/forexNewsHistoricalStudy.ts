import {FOREX_PAIRS,forexPipSize,type ForexPair} from './forexResearchBlueprint';
/** Offline event-study contract. Each event appears once per experiment.
 * Pre-release features exclude actual releases and post-event observations.
 * Synthetic fixtures must never be represented as empirical performance. */
export type NewsDirection='UP'|'DOWN'|'FLAT';
export type NewsFeature='INFLATION_NOWCAST_HOT'|'INFLATION_NOWCAST_COOL'|'INFLATION_NOWCAST_NEUTRAL';
export interface NewsHistoricalEvent{
 readonly eventId:string;readonly pair:ForexPair;readonly eventType:'CPI_MM';
 readonly scheduledAtMs:number;readonly releasedAtMs:number;
 readonly featureAsOfMs:number;readonly featureReceivedAtMs:number;
 readonly feature:NewsFeature;readonly featureEvidenceId:string;
 readonly featureModelFitThroughMs:number;
 readonly horizonMs:60000|300000|900000;
 readonly before:{atMs:number;receivedAtMs:number;bid:number;ask:number};
 readonly after:{atMs:number;receivedAtMs:number;bid:number;ask:number};
 readonly quoteSource:'MASSIVE'|'TWELVE_DATA';
 readonly provenance:'SYNTHETIC_FIXTURE'|'UNVERIFIED_HISTORICAL';
}
export interface NewsStudyConfig{
 readonly pair:ForexPair;readonly horizonMs:60000|300000|900000;
 readonly trainUntilMs:number;readonly calibrationUntilMs:number;readonly testUntilMs:number;
 readonly minTrain:number;readonly minCalibration:number;readonly minTest:number;
 readonly minBucket:number;readonly flatPips:number;
}
const id=(x:string)=>typeof x==='string'&&/^[A-Za-z0-9_.:-]{1,128}$/.test(x);
const time=(x:number)=>Number.isSafeInteger(x)&&x>0;
const features:readonly NewsFeature[]=['INFLATION_NOWCAST_HOT','INFLATION_NOWCAST_COOL','INFLATION_NOWCAST_NEUTRAL'];
const classes:readonly NewsDirection[]=['UP','DOWN','FLAT'];
type Probability=Record<NewsDirection,number>;
const count=():Probability=>({UP:0,DOWN:0,FLAT:0});
const probability=(c:Probability):Probability=>{const total=c.UP+c.DOWN+c.FLAT+3;return {UP:(c.UP+1)/total,DOWN:(c.DOWN+1)/total,FLAT:(c.FLAT+1)/total};};
const midpoint=(q:{bid:number;ask:number})=>q.bid+(q.ask-q.bid)/2;
const quoteOk=(q:NewsHistoricalEvent['before'])=>q&&time(q.atMs)&&time(q.receivedAtMs)&&q.atMs<=q.receivedAtMs&&Number.isFinite(q.bid)&&Number.isFinite(q.ask)&&q.bid>0&&q.ask>=q.bid;
const denied=(reason:string)=>({ok:false as const,reason,publicationAllowed:false as const,executionAllowed:false as const});
/**
 * Three chronological partitions: training learns feature-conditional frequencies;
 * calibration chooses a single fixed shrinkage weight against the training prior;
 * test is scored once, never used to choose the weight.
 * This is a categorical statistical baseline, not a trained neural/LLM model.
 */
export function runNewsHistoricalStudy(rows:readonly NewsHistoricalEvent[],cfg:NewsStudyConfig){
 if(!cfg||!FOREX_PAIRS.includes(cfg.pair)||![60000,300000,900000].includes(cfg.horizonMs)||![cfg.trainUntilMs,cfg.calibrationUntilMs,cfg.testUntilMs].every(time)||!(cfg.trainUntilMs<cfg.calibrationUntilMs&&cfg.calibrationUntilMs<cfg.testUntilMs)||![cfg.minTrain,cfg.minCalibration,cfg.minTest,cfg.minBucket].every(v=>Number.isSafeInteger(v)&&v>=1)||!Number.isFinite(cfg.flatPips)||cfg.flatPips<=0||rows.length>100000)return denied('INVALID_STUDY_CONFIG');
 const ids=new Set<string>(),releases=new Set<number>();
 const groups:{row:NewsHistoricalEvent;direction:NewsDirection}[][]=[[],[],[]];
 let provenance:NewsHistoricalEvent['provenance']|undefined;
 let source:NewsHistoricalEvent['quoteSource']|undefined;
 for(const r of rows){
  if(!r||r.pair!==cfg.pair||r.eventType!=='CPI_MM'||r.horizonMs!==cfg.horizonMs||!id(r.eventId)||!id(r.featureEvidenceId)||ids.has(r.eventId)||releases.has(r.releasedAtMs)||!features.includes(r.feature)||!['SYNTHETIC_FIXTURE','UNVERIFIED_HISTORICAL'].includes(r.provenance)||!['MASSIVE','TWELVE_DATA'].includes(r.quoteSource))return denied('INVALID_OR_DUPLICATE_EVENT');
  if((provenance&&provenance!==r.provenance)||(source&&source!==r.quoteSource))return denied('MIXED_PROVENANCE_OR_SOURCE');
  provenance=r.provenance;source=r.quoteSource;ids.add(r.eventId);releases.add(r.releasedAtMs);
  if(![r.scheduledAtMs,r.releasedAtMs,r.featureAsOfMs,r.featureReceivedAtMs,r.featureModelFitThroughMs].every(time)||r.featureModelFitThroughMs>=r.featureAsOfMs||r.featureAsOfMs>r.featureReceivedAtMs||r.featureReceivedAtMs>=r.scheduledAtMs||r.scheduledAtMs>r.releasedAtMs||r.scheduledAtMs-r.featureReceivedAtMs>3600000||!quoteOk(r.before)||!quoteOk(r.after)||r.before.atMs>=r.releasedAtMs||r.releasedAtMs-r.before.atMs>5000||r.before.receivedAtMs>=r.releasedAtMs||r.after.atMs!==r.releasedAtMs+r.horizonMs)return denied('INVALID_OR_LOOKAHEAD_TIMELINE');
  const partition=r.releasedAtMs<cfg.trainUntilMs?0:r.releasedAtMs<cfg.calibrationUntilMs?1:r.releasedAtMs<cfg.testUntilMs?2:-1;
  if(partition<0)return denied('EVENT_OUTSIDE_STUDY');
  const end=[cfg.trainUntilMs,cfg.calibrationUntilMs,cfg.testUntilMs][partition];
  const start=partition===0?0:[cfg.trainUntilMs,cfg.calibrationUntilMs][partition-1];
  if(r.after.receivedAtMs>=end||r.featureAsOfMs<start||r.before.atMs<start)return denied('PARTITION_BOUNDARY_OVERLAP');
  const move=(midpoint(r.after)-midpoint(r.before))/forexPipSize(r.pair);
  if(!Number.isFinite(move))return denied('INVALID_REACTION');
  const direction=move>cfg.flatPips?'UP':move< -cfg.flatPips?'DOWN':'FLAT';
  groups[partition].push({row:r,direction});
 }
 const [train,calibration,test]=groups;
 if(train.length<cfg.minTrain||calibration.length<cfg.minCalibration||test.length<cfg.minTest)return denied('INSUFFICIENT_PARTITION_SAMPLE');
 const totals=count(),buckets=new Map<NewsFeature,Probability>(),sizes=new Map<NewsFeature,number>();
 for(const e of train){totals[e.direction]++;const c=buckets.get(e.row.feature)??count();c[e.direction]++;buckets.set(e.row.feature,c);sizes.set(e.row.feature,(sizes.get(e.row.feature)??0)+1);}
 const prior=probability(totals);
 const estimate=(f:NewsFeature,w:number):Probability=>{
  const local=buckets.get(f);if(!local||(sizes.get(f)??0)<cfg.minBucket)return prior;
  const p=probability(local);return {UP:w*p.UP+(1-w)*prior.UP,DOWN:w*p.DOWN+(1-w)*prior.DOWN,FLAT:w*p.FLAT+(1-w)*prior.FLAT};
 };
 const score=(p:Probability,y:NewsDirection)=>classes.reduce((s,k)=>s+(p[k]-(k===y?1:0))**2,0);
 const average=(xs:typeof train,w:number)=>xs.reduce((s,e)=>s+score(estimate(e.row.feature,w),e.direction),0)/xs.length;
 let weight=0,best=average(calibration,0);
 for(const w of [.25,.5,.75,1]){const loss=average(calibration,w);if(loss<best-1e-12){best=loss;weight=w;}}
 const baselineBrier=test.reduce((s,e)=>s+score(prior,e.direction),0)/test.length;
 const modelBrier=average(test,weight);
 const reliability=classes.map(direction=>{
  const bins=Array.from({length:5},(_,i)=>({bin:i,count:0,sumProbability:0,sumActual:0}));
  for(const e of test){const p=estimate(e.row.feature,weight)[direction],b=bins[Math.min(4,Math.floor(p*5))];b.count++;b.sumProbability+=p;b.sumActual+=e.direction===direction?1:0;}
  return {direction,bins:bins.map(b=>({bin:b.bin,count:b.count,meanProbability:b.count?b.sumProbability/b.count:null,observedFrequency:b.count?b.sumActual/b.count:null}))};
 });
 return {ok:true as const,status:'OFFLINE_UNVERIFIED_EVENT_STUDY' as const,provenance,source,counts:{train:train.length,calibration:calibration.length,test:test.length},selectedShrinkageWeight:weight,calibrationBrier:best,testBrier:modelBrier,baselineBrier,reliability,publicationAllowed:false as const,executionAllowed:false as const};
}
