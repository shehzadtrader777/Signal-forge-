import {TIMEFRAME_SECONDS,type Candle,type Timeframe} from './marketData';

type Snapshot={candles:Candle[];source:'binance'|'unavailable'};
type FetchBars=(symbol:string,timeframe:Timeframe)=>Promise<unknown>;
const unavailable=():Snapshot=>({candles:[],source:'unavailable'});
/** Shared read-only chart requests. No execution permissions, no generated candles.
 * Identical requests share a flight; capped cache and concurrency bound browser workload.
 */
export function createResearchCandleReader(fetchBars:FetchBars,now=Date.now){
 const cache=new Map<string,{at:number;result:Snapshot}>();
 const flights=new Map<string,Promise<Snapshot>>();
 return async function read(symbol:string,timeframe:Timeframe,limit=160):Promise<Snapshot>{
   if(!/^[A-Z0-9]{2,20}USDT$/.test(symbol)||!Object.prototype.hasOwnProperty.call(TIMEFRAME_SECONDS,timeframe)||!Number.isInteger(limit)||limit<40||limit>160)return unavailable();
   const key=symbol+':'+timeframe;
   const copy=(v:Snapshot):Snapshot=>({source:v.source,candles:v.candles.slice(-limit).map(c=>({...c}))});
   const hit=cache.get(key),time=now();
   if(hit&&time>=hit.at&&time-hit.at<(hit.result.source==='binance'?15000:20000))return copy(hit.result);
   const current=flights.get(key);if(current)return copy(await current);
   if(flights.size>=3)return unavailable();
   const task=Promise.resolve().then(()=>fetchBars(symbol,timeframe)).then(raw=>{
     const p=raw as {source?:unknown;symbol?:unknown;interval?:unknown;candles?:unknown};
     if(p?.source!=='binance'||p.symbol!==symbol||p.interval!==timeframe||!Array.isArray(p.candles)||p.candles.length<40||p.candles.length>160)return unavailable();
     const bars=p.candles as Candle[];
     if(bars.some((c,i)=>!c||![c.time,c.open,c.high,c.low,c.close,c.volume].every(Number.isFinite)||!Number.isSafeInteger(c.time)||c.time<=0||c.time>Math.floor(now()/1000)||c.low<=0||c.high<c.low||c.open<c.low||c.open>c.high||c.close<c.low||c.close>c.high||c.volume<0||(i>0&&c.time<=bars[i-1].time)))return unavailable();
     if(Math.floor(now()/1000)-bars[bars.length-1].time>2*TIMEFRAME_SECONDS[timeframe])return unavailable();
     return {source:'binance' as const,candles:bars.map(c=>({...c}))};
   }).catch(unavailable).then(result=>{
     cache.delete(key);cache.set(key,{at:now(),result});
     if(cache.size>32){const oldest=cache.keys().next().value;if(oldest!==undefined)cache.delete(oldest);}
     return result;
   }).finally(()=>flights.delete(key));
   flights.set(key,task);
   return copy(await task);
 };
}
export const readResearchCandles=createResearchCandleReader(async(symbol,timeframe)=>{
 const controller=new AbortController();
 const timer=setTimeout(()=>controller.abort(),3500);
 try{
   const params=new URLSearchParams({symbol,interval:timeframe,limit:'160',market:'spot'});
   const response=await fetch('/api/binance/klines?'+params,{signal:controller.signal});
   if(!response.ok)throw Error('MARKET_DATA_UNAVAILABLE');
   return await response.json();
 }finally{clearTimeout(timer);}
});
