import {test} from 'node:test';
import assert from 'node:assert/strict';
import {PublicSpotResearchStream} from './publicSpotResearchStreamServer';
const socketFixture=()=>{
 const sent:string[]=[];
 return {sent,closed:false,onopen:null as (()=>void)|null,onmessage:null as ((e:{data:unknown})=>void)|null,onerror:null as (()=>void)|null,onclose:null as (()=>void)|null,send:(s:string)=>sent.push(s),close(){this.closed=true;}};
};
test('stream retains only recent matching spot observations and never allows execution',()=>{
 let now=1800000000000;const socket=socketFixture();
 const stream=new PublicSpotResearchStream('BYBIT_WS',()=>socket,()=>now);
 stream.tick();socket.onopen?.();
 assert.deepEqual(JSON.parse(socket.sent[0]),{op:'subscribe',args:['tickers.BTCUSDT','tickers.ETHUSDT','tickers.SOLUSDT']});
 socket.onmessage?.({data:JSON.stringify({topic:'tickers.BTCUSDT',type:'snapshot',ts:now,data:{symbol:'BTCUSDT',lastPrice:'100',bid1Price:'99',ask1Price:'101'}})});
 assert.equal(stream.snapshot().observations[0].priceUSDT,100);
 assert.equal(stream.snapshot().executionAllowed,false);
 now+=6000;assert.equal(stream.snapshot().status,'STALE');assert.equal(stream.snapshot().observations.length,0);
 now+=15000;stream.tick();assert.deepEqual(JSON.parse(socket.sent[1]),{op:'ping'});
 now+=15000;stream.tick();assert.equal(stream.snapshot().status,'BACKOFF');assert.equal(socket.closed,true);
 stream.stop();assert.equal(stream.snapshot().status,'STOPPED');
});
test('connection failures back off and stop after bounded retries',()=>{
 let now=1800000000000,calls=0;
 const stream=new PublicSpotResearchStream('OKX_WS',()=>{calls++;throw Error('offline');},()=>now);
 for(let i=0;i<8;i++){stream.tick();now+=61000;}
 assert.equal(calls,6);assert.equal(stream.snapshot().status,'CIRCUIT_OPEN');
 assert.equal(stream.snapshot().executionAllowed,false);
});
