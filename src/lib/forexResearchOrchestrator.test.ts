import test from 'node:test';
import assert from 'node:assert/strict';
import {evaluateForexResearch,type ForexResearchInput} from './forexResearchOrchestrator';
import type {ForexCandle} from './forexResearchContracts';
const end=1800000000000,now=end+1000,width=900000;
const rows:ForexCandle[]=Array.from({length:64},(_,i)=>({pair:'EUR/USD',timeframe:'15m',provider:'MASSIVE',basis:'MID',openedAtMs:end-(64-i)*width,closedAtMs:end-(63-i)*width,receivedAtMs:end-(63-i)*width+100,open:1.1,high:1.1001,low:1.0999,close:1.1,complete:true,synthetic:false}));
for(const i of [62,63])rows[i]={...rows[i],open:1.1005,high:i===62?1.10105:1.1012,low:1.1004,close:i===62?1.101:1.1011};
const fixture:ForexResearchInput={pair:'EUR/USD',asOfMs:now,intraday:rows,hourly:[],quotes:[{pair:'EUR/USD',provider:'MASSIVE',observedAtMs:now-100,bid:1.10105,ask:1.10115,synthetic:false},{pair:'EUR/USD',provider:'TWELVE_DATA',observedAtMs:now-100,bid:1.10105,ask:1.10115,synthetic:false}],session:{rangeStartMs:rows[0].openedAtMs,rangeEndMs:rows[7].closedAtMs,activeUntilMs:now+3600000,marketOpen:true,eventBlackout:false,calendarObservedAtMs:now-100},rates:[]};
test('unified forex research applies shared vetoes before every strategy',()=>{
 const inputs:ForexResearchInput[]=[{...fixture,session:{...fixture.session,eventBlackout:true}},{...fixture,session:{...fixture.session,marketOpen:false}},{...fixture,session:{...fixture.session,calendarObservedAtMs:now-61000}},{...fixture,quotes:fixture.quotes.slice(0,1)},{...fixture,intraday:rows.map((r,i)=>i===63?{...r,complete:false}:r)}];
 for(const input of inputs){const r=evaluateForexResearch(input);assert.equal(r.bias,'NEUTRAL');assert.equal(r.outcomes.length,0);assert.equal(r.publicationAllowed,false);assert.equal(r.executionAllowed,false);assert.equal(r.brokerConnectionAllowed,false);}
});
test('unified research records six evaluations but agreement never grants permission',()=>{
 const r=evaluateForexResearch(fixture);
 assert.equal(r.outcomes.length,6);assert.equal(r.bias,'BULLISH');assert.equal(r.reason,'UNVERIFIED_CROSS_FAMILY_HYPOTHESIS');
 assert.equal(r.publicationAllowed,false);assert.equal(r.executionAllowed,false);
 const rates:ForexResearchInput['rates']=[{currency:'EUR',source:'OFFICIAL_CENTRAL_BANK',policyRatePct:3,priorPolicyRatePct:3.5,releasedAtMs:now-2000,receivedAtMs:now-1000,vintage:'AS_RELEASED'},{currency:'USD',source:'OFFICIAL_CENTRAL_BANK',policyRatePct:4,priorPolicyRatePct:4,releasedAtMs:now-2000,receivedAtMs:now-1000,vintage:'AS_RELEASED'}];
 const conflict=evaluateForexResearch({...fixture,rates});assert.equal(conflict.bias,'NEUTRAL');assert.equal(conflict.reason,'STRATEGY_CONFLICT_VETO');
});
