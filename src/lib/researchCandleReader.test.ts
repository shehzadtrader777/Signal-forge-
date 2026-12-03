import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createResearchCandleReader} from './researchCandleReader';
const now=1800000000000;
const bars=Array.from({length:160},(_,i)=>({time:now/1000-(159-i)*3600,open:100,high:102,low:99,close:101,volume:1}));
test('identical chart requests coalesce and return only requested count',async()=>{
 let calls=0;
 const read=createResearchCandleReader(async(symbol,interval)=>{calls++;return {source:'binance',symbol,interval,candles:bars};},()=>now);
 const [a,b]=await Promise.all([read('BTCUSDT','1h',120),read('BTCUSDT','1h')]);
 assert.equal(calls,1);assert.equal(a.candles.length,120);assert.equal(b.candles.length,160);
 a.candles[0].close=1;
 assert.equal((await read('BTCUSDT','1h',120)).candles[0].close,101);
 assert.equal(calls,1);
});
test('synthetic, mismatched-market and malformed or stale candles fail closed',async()=>{
 for(const payload of [{source:'cache',candles:bars},{source:'binance_futures',candles:bars},{source:'binance',candles:bars.map(b=>({...b,time:b.time-86400}))},{source:'binance',candles:[...bars.slice(0,-1),{...bars[159],low:-1}]}]){
  const read=createResearchCandleReader(async(symbol,interval)=>({...payload,symbol,interval}),()=>now);
  assert.deepEqual(await read('BTCUSDT','1h'),{source:'unavailable',candles:[]});
 }
});
test('failed requests cool down and concurrency is capped',async()=>{
 let calls=0;
 const read=createResearchCandleReader(async()=>{calls++;throw Error('unavailable');},()=>now);
 await read('BTCUSDT','1h');await read('BTCUSDT','1h');assert.equal(calls,1);
 let release!:()=>void;
 const barrier=new Promise<void>(resolve=>{release=resolve;});
 const bounded=createResearchCandleReader(async(symbol,interval)=>{await barrier;return {source:'binance',symbol,interval,candles:bars};},()=>now);
 const active=['BTCUSDT','ETHUSDT','SOLUSDT'].map(s=>bounded(s,'1h'));
 assert.equal((await bounded('BNBUSDT','1h')).source,'unavailable');
 release();await Promise.all(active);
});

test('wrong symbol, interval or missing provider identity cannot be shown as verified',async()=>{
 for(const payload of [{source:'binance',symbol:'ETHUSDT',interval:'1h',candles:bars},{source:'binance',symbol:'BTCUSDT',interval:'4h',candles:bars},{source:'binance',candles:bars}]){
 const read=createResearchCandleReader(async()=>payload,()=>now);
 assert.equal((await read('BTCUSDT','1h')).source,'unavailable');
 }
});
