import {test} from 'node:test';
import assert from 'node:assert/strict';
import {evaluateRegimeAdaptiveResearch,type RegimeResearchInput,type MatchedResearchWindow} from './regimeAdaptiveResearch';
const rows:MatchedResearchWindow[]=Array.from({length:40},(_,i)=>({startMs:i*10,endMs:i*10+10,regime:'TRENDING',outcomes:{base:0.1,other:0.5}}));
const input:RegimeResearchInput={candidateIds:['base','other'],baselineId:'base',trainEndMs:200,source:'SYNTHETIC_FIXTURE',synthetic:true,frictionIncluded:true,windows:rows};
test('learns from training only, reports frozen matched holdout and never authorizes trades',()=>{
 const a=evaluateRegimeAdaptiveResearch(input);
 assert.equal(a.policy.TRENDING.candidateId,'other');assert.equal(a.policy.NORMAL.candidateId,null);
 assert.equal(a.trainingWindows,20);assert.equal(a.selectedWindows,20);
 assert.equal(a.screenPassed,true);assert.equal(a.researchCriterionMet,false);assert.equal(a.provenanceVerified,false);assert.equal(a.source,'SYNTHETIC_FIXTURE');assert.equal(a.executionAuthorized,false);assert.equal(a.liveTradingApproved,false);
 const b=evaluateRegimeAdaptiveResearch({...input,windows:rows.map((w,i)=>i<20?w:{...w,outcomes:{base:1,other:-1}})});
 assert.deepEqual(a.policy,b.policy);assert.equal(b.screenPassed,false);assert.equal(b.researchCriterionMet,false);
});
test('abstains on sparse and negative training and insufficient holdout',()=>{
 const a=evaluateRegimeAdaptiveResearch({...input,trainEndMs:100});
 assert.equal(a.policy.TRENDING.candidateId,null);assert.equal(a.selectedWindows,0);assert.equal(a.screenPassed,false);assert.equal(a.researchCriterionMet,false);
 const b=evaluateRegimeAdaptiveResearch({...input,windows:rows.map(w=>({...w,outcomes:{base:-1,other:-2}}))});
 assert.equal(b.policy.TRENDING.candidateId,null);assert.equal(b.screenPassed,false);assert.equal(b.researchCriterionMet,false);
 assert.equal(evaluateRegimeAdaptiveResearch({...input,windows:rows.slice(0,25)}).screenPassed,false);
});
test('rejects leakage, missing matched outcomes, malformed bounds and costs',()=>{
 assert.throws(()=>evaluateRegimeAdaptiveResearch({...input,trainEndMs:195}));
 assert.throws(()=>evaluateRegimeAdaptiveResearch({...input,windows:[rows[0],rows[0]]}));
 assert.throws(()=>evaluateRegimeAdaptiveResearch({...input,windows:[{...rows[0],outcomes:{base:1}}]}));
 assert.throws(()=>evaluateRegimeAdaptiveResearch({...input,windows:[{...rows[0],outcomes:{base:1,other:NaN}}]}));
 assert.throws(()=>evaluateRegimeAdaptiveResearch({...input,trainEndMs:Infinity}));
 assert.throws(()=>evaluateRegimeAdaptiveResearch({...input,candidateIds:['base','base']}));
});

test('rejects inconsistent fixture labels and negative split, and never attests provenance',()=>{
 assert.throws(()=>evaluateRegimeAdaptiveResearch({...input,source:'HISTORICAL_REPLAY'} as unknown as RegimeResearchInput));
 assert.throws(()=>evaluateRegimeAdaptiveResearch({...input,trainEndMs:-1}));
 const claimedHistorical=evaluateRegimeAdaptiveResearch({...input,source:'HISTORICAL_REPLAY',synthetic:false});
 assert.equal(claimedHistorical.screenPassed,true);assert.equal(claimedHistorical.researchCriterionMet,true);assert.equal(claimedHistorical.provenanceVerified,false);
 assert.equal(claimedHistorical.executionAuthorized,false);assert.equal(claimedHistorical.liveTradingApproved,false);
});
