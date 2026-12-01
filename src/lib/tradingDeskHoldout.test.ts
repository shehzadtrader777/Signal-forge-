import test from 'node:test';
import assert from 'node:assert/strict';
import {evaluateTradingDeskHoldout,type WatchStudyPlan,type WatchStudySample} from './tradingDeskHoldout';
const t=1800057600000,w=60000;
const plan:WatchStudyPlan={symbol:'BTCUSDT',interval:'1m',holdoutStartMs:t,holdoutEndMs:t+2*w,minSamples:1,frictionBps:5,provenance:'SYNTHETIC_FIXTURE'};
function window(venue:'BINANCE'|'BYBIT',end:number,finalPrice=103){
 return Array.from({length:21},(_,i)=>{
  const start=end+(i-21)*w,close=start+w===t?101.9:start+w===t+w?finalPrice:100,high=Math.max(102,close),volume=start+w===t?160:100;
  return venue==='BINANCE'?[start,100,high,98,close,1,start+w-1,volume]:[start,100,high,98,close,1,volume];
 });
}
const sample:WatchStudySample={closeAtMs:t,observedAtMs:t+2000,binanceWindow:window('BINANCE',t),bybitWindow:window('BYBIT',t),outcomeObservedAtMs:t+w+2000,binanceOutcomeWindow:window('BINANCE',t+w),bybitOutcomeWindow:window('BYBIT',t+w)};
test('holdout separates watch hypotheses from closed patterns and never grants authority',()=>{
 const r=evaluateTradingDeskHoldout([sample],plan);
 assert.equal(r.ok,true);if(!r.ok)return;
 assert.equal(r.near.observed,1);assert.equal(r.near.agreement,1);assert.equal(r.closed.observed,0);
 assert.equal(r.independentEvidenceVerified,false);assert.equal(r.publicationAllowed,false);assert.equal(r.executionAllowed,false);
 const mixed=evaluateTradingDeskHoldout([{...sample,bybitOutcomeWindow:window('BYBIT',t+w,100)}],plan);
 assert.equal(mixed.ok,true);if(mixed.ok)assert.equal(mixed.near.venueOutcomeDisagreement,1);
});
test('holdout rejects missing data, hindsight and incomplete windows',()=>{
 assert.equal(evaluateTradingDeskHoldout([],plan).ok,false);
 for(const patch of [{observedAtMs:t-1},{outcomeObservedAtMs:t+w-1},{closeAtMs:t+w},{binanceWindow:[]},{binanceOutcomeWindow:sample.binanceWindow}]){
  assert.equal(evaluateTradingDeskHoldout([{...sample,...patch}],plan).ok,false);
 }
});

test('holdout rejects changes to overlapping closed observations',()=>{
 const changed=window('BINANCE',t+w).map((r,i)=>i===5?r.map((v,j)=>j===7?Number(v)+1:v):r);
 const result=evaluateTradingDeskHoldout([{...sample,binanceOutcomeWindow:changed}],plan);
 assert.equal(result.ok,false);if(!result.ok)assert.equal(result.reason,'INCONSISTENT_CLOSED_CANDLE_HISTORY');
});
