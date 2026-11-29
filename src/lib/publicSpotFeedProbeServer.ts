import { normalizePublicSpotTicker } from './publicSpotTickerAdapters';
import type { MarketQuote } from './trustedMarketSourceArbiter';
type Provider='BYBIT_WS'|'OKX_WS';
interface ProbeSocket {
  onopen: (()=>void)|null;
  onmessage: ((e:{data:unknown})=>void)|null;
  onerror: (()=>void)|null;
  onclose: (()=>void)|null;
  send(data:string):void;
  close():void;
}
type Result = {ok:true;quote:MarketQuote;executionAllowed:false} | {ok:false;code:'INVALID'|'UNAVAILABLE'|'TIMEOUT';executionAllowed:false};
const endpoint:Record<Provider,string>={BYBIT_WS:'wss://stream.bybit.com/v5/public/spot',OKX_WS:'wss://ws.okx.com/ws/v5/public'};
/** One-shot public spot observation, no credentials, no persistent connection, no execution authority. */
export async function probePublicSpotFeed(provider:Provider,symbol:string,opts:{factory?:(url:string)=>ProbeSocket;now?:()=>number;timeoutMs?:number}={}):Promise<Result>{
  if ((provider!=='BYBIT_WS'&&provider!=='OKX_WS')||typeof symbol!=='string'||!/^[A-Z0-9]{2,15}USDT$/.test(symbol)) return {ok:false,code:'INVALID',executionAllowed:false};
  const factory=opts.factory??((url:string)=>new globalThis.WebSocket(url) as unknown as ProbeSocket);
  const now=opts.now??Date.now;
  const timeout=Math.min(8000,Math.max(10,opts.timeoutMs??5000));
  return new Promise(resolve=>{
    let socket:ProbeSocket|undefined;
    let settled=false;
    const finish=(result:Result)=>{
      if(settled)return;settled=true;clearTimeout(timer);
      if(socket){socket.onopen=null;socket.onmessage=null;socket.onerror=null;socket.onclose=null;try{socket.close();}catch{/* closed */}}
      resolve(result);
    };
    const unavailable=()=>finish({ok:false,code:'UNAVAILABLE',executionAllowed:false});
    const timer=setTimeout(()=>finish({ok:false,code:'TIMEOUT',executionAllowed:false}),timeout);
    try{
      socket=factory(endpoint[provider]);
      socket.onopen=()=>{
        try{
          socket?.send(JSON.stringify(provider==='BYBIT_WS'?{op:'subscribe',args:['tickers.'+symbol]}:{op:'subscribe',args:[{channel:'tickers',instId:symbol.slice(0,-4)+'-USDT'}]}));
        }catch{unavailable();}
      };
      socket.onmessage=({data})=>{
        if(typeof data!=='string'||data.length>32768)return;
        try{
          const quote=normalizePublicSpotTicker(provider,JSON.parse(data),symbol,now());
          if(quote)finish({ok:true,quote,executionAllowed:false});
        }catch{/* ignore malformed frames until timeout */}
      };
      socket.onerror=unavailable;socket.onclose=unavailable;
    }catch{unavailable();}
  });
}
