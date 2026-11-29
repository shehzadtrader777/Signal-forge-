type Provider='BYBIT_WS'|'OKX_WS';
type Status='STOPPED'|'CONNECTING'|'AWAITING_TICK'|'OBSERVING'|'BACKOFF'|'CIRCUIT_OPEN'|'STALE';
export interface SpotObservation {symbol:string;priceUSDT:number;observedAtMs:number;receivedAtMs:number}
export interface ResearchProviderView {provider:Provider;status:Status;observations:SpotObservation[]}
export interface ResearchStreamView {enabled:boolean;providers:ResearchProviderView[]}
const statuses:Status[]=['STOPPED','CONNECTING','AWAITING_TICK','OBSERVING','BACKOFF','CIRCUIT_OPEN','STALE'];
const record=(v:unknown):v is Record<string,unknown>=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const timestamp=(v:unknown):v is number=>typeof v==='number'&&Number.isSafeInteger(v)&&v>0&&v<=8.64e15;
export function parseResearchStreamView(raw:unknown,now:number):ResearchStreamView|null {
 if(!record(raw)||raw.ok!==true||raw.executionAllowed!==false||typeof raw.enabled!=='boolean'||!Array.isArray(raw.providers)||!timestamp(now))return null;
 if(!raw.enabled)return raw.providers.length===0?{enabled:false,providers:[]}:null;
 if(raw.providers.length!==2)return null;
 const providers:ResearchProviderView[]=[];const seen=new Set<string>();
 for(const p of raw.providers){
  if(!record(p)||(p.provider!=='BYBIT_WS'&&p.provider!=='OKX_WS')||seen.has(p.provider)||p.executionAllowed!==false||!statuses.includes(p.status as Status)||!Array.isArray(p.observations)||p.observations.length>3)return null;
  seen.add(p.provider);
  const observations:SpotObservation[]=[];const symbols=new Set<string>();
  for(const q of p.observations){
   if(!record(q)||typeof q.symbol!=='string'||!['BTCUSDT','ETHUSDT','SOLUSDT'].includes(q.symbol)||symbols.has(q.symbol)||typeof q.priceUSDT!=='number'||!Number.isFinite(q.priceUSDT)||q.priceUSDT<=0||!timestamp(q.observedAtMs)||!timestamp(q.receivedAtMs)||q.observedAtMs>q.receivedAtMs)return null;
   symbols.add(q.symbol);
   if(q.receivedAtMs<=now&&now-q.observedAtMs<=5000)observations.push({symbol:q.symbol,priceUSDT:q.priceUSDT,observedAtMs:q.observedAtMs,receivedAtMs:q.receivedAtMs});
  }
  if(p.status!=='OBSERVING'&&p.observations.length)return null;
  providers.push({provider:p.provider,status:p.status==='OBSERVING'&&!observations.length?'STALE':p.status as Status,observations});
 }
 return {enabled:true,providers};
}
