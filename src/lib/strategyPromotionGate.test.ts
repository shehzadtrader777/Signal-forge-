import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { evaluateStrategyPromotion, scoreResearchCandidate, type StrategyEvidence } from './strategyPromotionGate';

const valid: StrategyEvidence={
 strategyId:'test-paper-1', sourceKind:'PAPER_TRADES', independentOutOfSample:true,
 evidenceWindowDays:90, closedTrades:120, minClosedTradesRequired:100,
 maxDrawdownPct:3, maxDrawdownLimitPct:5, observedProfitFactor:1.2,
 netOfFees:true, slippageIncluded:true, leakageCheckPassed:true,
 reproducibleSnapshot:true, activeHardHalt:false,securityIncidentUnresolved:false,
};
test('research projections never promote to owner-ready or live trading',()=>{
 const v=evaluateStrategyPromotion({...valid,sourceKind:'SIMULATED_PRIOR'});
 assert.equal(v.stage,'RESEARCH');assert.equal(v.eligibleForOwnerReview,false);assert.equal(v.liveTradingApproved,false);
});
test('independently validated paper record can only reach owner review',()=>{
 const v=evaluateStrategyPromotion(valid);
 assert.equal(v.stage,'OWNER_REVIEW');assert.equal(v.eligibleForOwnerReview,true);assert.equal(v.liveTradingApproved,false);
});
test('risk, security, and missing friction reject promotion',()=>{
 for(const bad of [{activeHardHalt:true},{securityIncidentUnresolved:true},{netOfFees:false},{slippageIncluded:false},{leakageCheckPassed:false},{maxDrawdownPct:6},{closedTrades:10},{independentOutOfSample:false}]){
  const v=evaluateStrategyPromotion({...valid,...bad});
  assert.equal(v.eligibleForOwnerReview,false);assert.equal(v.liveTradingApproved,false);
 }
});

test('malformed numeric evidence cannot pass promotion',()=>{
 for(const bad of [{evidenceWindowDays:NaN},{evidenceWindowDays:Infinity},{minClosedTradesRequired:NaN},{minClosedTradesRequired:0},{maxDrawdownLimitPct:NaN},{maxDrawdownLimitPct:Infinity},{strategyId:''}]){
  const v=evaluateStrategyPromotion({...valid,...bad});assert.equal(v.eligibleForOwnerReview,false);assert.equal(v.liveTradingApproved,false);
 }
});
test('research ranking discounts small samples, penalizes drawdown, rejects invalid input',()=>{
 const e={expectancyR:1,netReturnPct:3,maxDrawdownPct:2,trades:80};
 assert.ok(scoreResearchCandidate(e)>scoreResearchCandidate({...e,trades:2}));
 assert.ok(scoreResearchCandidate(e)>scoreResearchCandidate({...e,maxDrawdownPct:8}));
 assert.ok(scoreResearchCandidate(e)>scoreResearchCandidate({...e,netReturnPct:-3}));
 assert.equal(scoreResearchCandidate({...e,trades:0}),-100);
 assert.equal(scoreResearchCandidate({...e,expectancyR:NaN}),-1000000);
});
