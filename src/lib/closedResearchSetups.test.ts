import {test} from 'node:test';
import assert from 'node:assert/strict';
import {latestClosedResearchBars,inspectClosedResearchSetup} from './closedResearchSetups';
import {TRACKED_COINS} from './marketData';
const now=1800000000000;
const step=3600;
const current=Math.floor(now/1000/step)*step;
const bars=Array.from({length:100},(_,i)=>({time:current-(99-i)*step,open:100,high:102,low:99,close:101,volume:1}));
test('research uses latest completed candle and excludes forming bar',()=>{
 const result=latestClosedResearchBars(bars,'1h',now);
 assert.equal(result.length,99);
 assert.equal(result.at(-1)?.time,current-step);
});
test('stale, gapped or invalid OHLC data never reaches signal calculation',()=>{
 for(const input of [bars.slice(0,-2),bars.filter((_,i)=>i!==50),bars.map((b,i)=>i===70?{...b,close:-1}:b),bars.slice(-30)]){
  assert.deepEqual(latestClosedResearchBars(input,'1h',now),[]);
  assert.equal(inspectClosedResearchSetup(TRACKED_COINS[0],'1h',{source:'binance',candles:input},now),null);
 }
});
test('synthetic or unavailable source cannot emit a research setup',()=>{
 for(const source of ['simulated_fallback','cache','unavailable','binance_futures']){
  assert.equal(inspectClosedResearchSetup(TRACKED_COINS[0],'1h',{source,candles:bars},now),null);
 }
});
