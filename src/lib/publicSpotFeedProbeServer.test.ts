import {test} from 'node:test';
import assert from 'node:assert/strict';
import {probePublicSpotFeed} from './publicSpotFeedProbeServer';
const now=1800000000000;
test('public probe validates frame and closes socket without authorizing execution',async()=>{
  let sent='',closed=false,url='';
  const socket={onopen:null as (()=>void)|null,onmessage:null as ((e:{data:unknown})=>void)|null,onerror:null as (()=>void)|null,onclose:null as (()=>void)|null,send:(s:string)=>{sent=s;},close:()=>{closed=true;}};
  const promise=probePublicSpotFeed('BYBIT_WS','BTCUSDT',{factory:u=>{url=u;return socket;},now:()=>now});
  socket.onopen?.();
  assert.equal(url,'wss://stream.bybit.com/v5/public/spot');
  assert.deepEqual(JSON.parse(sent),{op:'subscribe',args:['tickers.BTCUSDT']});
  socket.onmessage?.({data:'bad'});
  socket.onmessage?.({data:JSON.stringify({topic:'tickers.BTCUSDT',type:'snapshot',ts:now-20,data:{symbol:'BTCUSDT',lastPrice:'100',bid1Price:'99',ask1Price:'101'}})});
  const result=await promise;
  assert.equal(result.ok,true);assert.equal(result.executionAllowed,false);assert.equal(closed,true);
});
test('probe fails closed on timeout or connection failure',async()=>{
  const socket={onopen:null,onmessage:null,onerror:null,onclose:null,send:()=>{},close:()=>{}};
  const result=await probePublicSpotFeed('OKX_WS','ETHUSDT',{factory:()=>socket,timeoutMs:10});
  assert.deepEqual(result,{ok:false,code:'TIMEOUT',executionAllowed:false});
  const failed=await probePublicSpotFeed('OKX_WS','ETHUSDT',{factory:()=>{throw Error('offline');}});
  assert.deepEqual(failed,{ok:false,code:'UNAVAILABLE',executionAllowed:false});
});
