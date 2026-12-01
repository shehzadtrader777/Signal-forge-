import {normalizePublicSpotTicker} from './publicSpotTickerAdapters';
import type {MarketQuote} from './trustedMarketSourceArbiter';
type Provider='BYBIT_WS'|'OKX_WS';
type Socket={
 onopen:(()=>void)|null;onmessage:((event:{data:unknown})=>void)|null;
 onerror:(()=>void)|null;onclose:(()=>void)|null;
 send(data:string):void;close():void;
};
const pairs=['BTCUSDT','ETHUSDT','SOLUSDT'] as const;
const endpoints={BYBIT_WS:'wss://stream.bybit.com/v5/public/spot',OKX_WS:'wss://ws.okx.com/ws/v5/public'};
/** Fixed, bounded spot research subscription. Never grants trading authority. */
export class PublicSpotResearchStream {
 private socket:Socket|null=null;
 private state:'STOPPED'|'CONNECTING'|'AWAITING_TICK'|'OBSERVING'|'BACKOFF'|'CIRCUIT_OPEN'='STOPPED';
 private lastFrame=0;private lastPing=0;private retryAt=0;private failures=0;private openedAt=0;
 private quotes=new Map<string,MarketQuote>();
 constructor(private readonly provider:Provider,private readonly factory:(url:string)=>Socket=url=>new globalThis.WebSocket(url) as unknown as Socket,private readonly clock:()=>number=Date.now){}
 private disconnect(){
  const socket=this.socket;this.socket=null;this.quotes.clear();
  if(socket){socket.onopen=null;socket.onmessage=null;socket.onerror=null;socket.onclose=null;try{socket.close();}catch{/* closed */}}
 }
 stop(){this.disconnect();this.state='STOPPED';this.failures=0;this.retryAt=0;}
 private fail(){
  this.disconnect();this.failures+=1;
  this.state=this.failures>=6?'CIRCUIT_OPEN':'BACKOFF';
  this.retryAt=this.clock()+Math.min(60_000,2000*2**(this.failures-1));
 }
 tick(){
  const now=this.clock();
  if(this.state==='CIRCUIT_OPEN'||now<this.retryAt)return;
  if(!this.socket){this.connect(now);return;}
  if(this.state==='CONNECTING'){if(now-this.openedAt>10_000)this.fail();return;}
  if(now-this.lastFrame>35_000){this.fail();return;}
  if(now-this.lastPing>=20_000){
   try{this.socket.send(this.provider==='BYBIT_WS'?JSON.stringify({op:'ping'}):'ping');this.lastPing=now;}catch{this.fail();}
  }
 }
 private connect(now:number){
  this.state='CONNECTING';this.openedAt=now;
  try{
   const socket=this.factory(endpoints[this.provider]);this.socket=socket;
   socket.onopen=()=>{
    if(this.socket!==socket)return;
    this.state='AWAITING_TICK';this.lastFrame=this.clock();this.lastPing=this.lastFrame;
    try{socket.send(JSON.stringify({op:'subscribe',args:this.provider==='BYBIT_WS'?pairs.map(p=>'tickers.'+p):pairs.map(p=>({channel:'tickers',instId:p.slice(0,-4)+'-USDT'}))}));}catch{this.fail();}
   };
   socket.onmessage=({data})=>{
    if(this.socket!==socket||typeof data!=='string'||data.length>32768)return;
    const received=this.clock();this.lastFrame=received;
    try{
     const raw=JSON.parse(data);
     for(const pair of pairs){
      const quote=normalizePublicSpotTicker(this.provider,raw,pair,received);
      if(!quote)continue;
      const previous=this.quotes.get(pair);
      if(previous&&quote.observedAtMs<previous.observedAtMs)continue;
      this.quotes.set(pair,quote);this.state='OBSERVING';this.failures=0;this.retryAt=0;
     }
    }catch{/* malformed frames never become observations */}
   };
   socket.onerror=socket.onclose=()=>{if(this.socket===socket)this.fail();};
  }catch{this.fail();}
 }
 snapshot(){
  const now=this.clock();
  const observations=[...this.quotes.values()].filter(q=>now>=q.receivedAtMs&&now>=q.observedAtMs&&now-q.observedAtMs<=5000).map(q=>({symbol:q.symbol,priceUSDT:q.priceUsd,observedAtMs:q.observedAtMs,receivedAtMs:q.receivedAtMs}));
  return {provider:this.provider,status:this.state==='OBSERVING'&&!observations.length?'STALE':this.state,observations,executionAllowed:false as const};
 }
}
