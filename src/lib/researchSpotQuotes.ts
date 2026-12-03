import type {ClosedResearchSetup} from './closedResearchSetups';
export type ResearchSpotQuote={symbol:string;price:number;observedAtMs:number;provider:'binance_spot_ws'|'binance_spot_rest'};
export const QUOTE_MAX_AGE_MS=20000;
export function parseResearchSpotQuote(raw:unknown,symbol:string,now:number):ResearchSpotQuote|null{
 if(!raw||typeof raw!=='object'||!Number.isSafeInteger(now))return null;
 const p=raw as {ok?:unknown;quote?:Record<string,unknown>};
 const q=p.quote;
 if(p.ok!==true||!q||q.symbol!==symbol||q.provenance!=='LIVE_EXCHANGE'||q.dataQuality!=='LIVE'||q.fetchStatus!=='OK_LIVE_EXCHANGE'||(q.provider!=='binance_spot_ws'&&q.provider!=='binance_spot_rest')||typeof q.price!=='number'||!Number.isFinite(q.price)||q.price<=0||typeof q.sourceTimestampIso!=='string')return null;
 const observedAtMs=Date.parse(q.sourceTimestampIso);
 if(!Number.isSafeInteger(observedAtMs)||observedAtMs>now||now-observedAtMs>QUOTE_MAX_AGE_MS)return null;
 return {symbol,price:q.price,observedAtMs,provider:q.provider};
}
export function isResearchSetupInZone(setup:ClosedResearchSetup,quote:ResearchSpotQuote|undefined,now:number):boolean{
 return !!quote&&quote.symbol===setup.signal.symbol&&Number.isFinite(quote.price)&&quote.price>0&&Number.isSafeInteger(now)&&Number.isSafeInteger(quote.observedAtMs)&&quote.observedAtMs>=setup.observedAtMs&&quote.observedAtMs<=now&&now-quote.observedAtMs<=QUOTE_MAX_AGE_MS&&Number.isFinite(setup.entryZone.low)&&Number.isFinite(setup.entryZone.high)&&setup.entryZone.low>0&&setup.entryZone.high>=setup.entryZone.low&&quote.price>=setup.entryZone.low&&quote.price<=setup.entryZone.high;
}
export async function readResearchSpotQuote(symbol:string,signal:AbortSignal):Promise<ResearchSpotQuote|null>{
 if(!/^[A-Z0-9]{2,20}USDT$/.test(symbol))return null;
 try{
 const response=await fetch('/api/market/router/quote?'+new URLSearchParams({symbol,fallback:'false'}),{signal,cache:'no-store'});
 if(!response.ok)return null;
 return parseResearchSpotQuote(await response.json(),symbol,Date.now());
 }catch{return null;}
}
