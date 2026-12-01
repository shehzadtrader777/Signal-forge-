import test from 'node:test';
import assert from 'node:assert/strict';
import {evaluateSessionBreakout,evaluateMacroDivergence,evaluateRelativeStrength,type RateObservation} from './forexContextResearch';
import {type ForexCandle} from './forexResearchContracts';
import {type ForexObservation,type ForexPair} from './forexResearchBlueprint';
const end=1800000000000,now=end+1000;
const bars=(pair:ForexPair,tf:'15m'|'1h',price=1.1,step=0):ForexCandle[]=>{
 const width=tf==='15m'?900000:3600000;
 return Array.from({length:24},(_,i)=>{
  const close=price+step*i;
  return {pair,timeframe:tf,provider:'MASSIVE',basis:'MID',openedAtMs:end-(24-i)*width,closedAtMs:end-(23-i)*width,receivedAtMs:end-(23-i)*width+100,open:close,high:close+.0001,low:close-.0001,close,complete:true,synthetic:false};
 });
};
test('session research requires calendar, complete range, parity and two closed breakout bars',()=>{
 const rows=bars('EUR/USD','15m');
 for(const i of [22,23])rows[i]={...rows[i],open:1.101,close:1.101,high:1.1011,low:1.1009};
 const quote:ForexObservation={pair:'EUR/USD',provider:'MASSIVE',observedAtMs:now-100,bid:1.10095,ask:1.10105,synthetic:false};
 const quotes:ForexObservation[]=[quote,{...quote,provider:'TWELVE_DATA'}];
 const window={rangeStartMs:rows[0].openedAtMs,rangeEndMs:rows[7].closedAtMs,activeUntilMs:end+3600000,marketOpen:true,eventBlackout:false,calendarObservedAtMs:now-100};
 const ok=evaluateSessionBreakout('EUR/USD',rows,quotes,window,now);
 assert.equal(ok.bias,'BULLISH');assert.equal(ok.publicationAllowed,false);assert.equal(ok.executionAllowed,false);
 for(const patch of [{eventBlackout:true},{marketOpen:false},{calendarObservedAtMs:now-61000},{rangeStartMs:window.rangeStartMs-900000}]){
  assert.equal(evaluateSessionBreakout('EUR/USD',rows,quotes,{...window,...patch},now).bias,'NEUTRAL');
 }
 assert.equal(evaluateSessionBreakout('EUR/USD',rows,[quote],window,now).bias,'NEUTRAL');
});
test('macro research rejects lookahead, stale vintages and conflicting releases',()=>{
 const a:RateObservation={currency:'EUR',source:'OFFICIAL_CENTRAL_BANK',policyRatePct:3.5,priorPolicyRatePct:3,releasedAtMs:now-10000,receivedAtMs:now-9000,vintage:'AS_RELEASED'};
 const b:RateObservation={...a,currency:'USD',policyRatePct:4,priorPolicyRatePct:4};
 assert.equal(evaluateMacroDivergence('EUR/USD',[a,b],now).bias,'BULLISH');
 for(const observations of [[a],[a,{...b,receivedAtMs:now+1}],[a,{...b,releasedAtMs:now-46*86400000}],[a,b,{...b,policyRatePct:5}]]){
  const r=evaluateMacroDivergence('EUR/USD',observations,now);
  assert.equal(r.bias,'NEUTRAL');assert.equal(r.executionAllowed,false);
 }
});
test('relative strength requires synchronized common-currency legs with correct orientation',()=>{
 const a=bars('EUR/USD','1h',1.1,.0004),b=bars('GBP/USD','1h',1.3);
 const r=evaluateRelativeStrength('EUR/GBP','USD',a,b,now);
 assert.equal(r.bias,'BULLISH');assert.equal(r.publicationAllowed,false);
 assert.equal(evaluateRelativeStrength('EUR/GBP','USD',a,b.slice(1),now).bias,'NEUTRAL');
 assert.equal(evaluateRelativeStrength('EUR/GBP','EUR',a,b,now).bias,'NEUTRAL');
 assert.equal(evaluateRelativeStrength('EUR/GBP','USD',a,b.map(x=>({...x,synthetic:true})),now).bias,'NEUTRAL');
});
