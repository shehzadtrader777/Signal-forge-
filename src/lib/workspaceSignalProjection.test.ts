import test from 'node:test';
import assert from 'node:assert/strict';
import { selectInZoneWorkspaceSignals } from './workspaceSignalProjection';
import type { BackendExecutionPipelineSnapshot } from './executionPipeline';

const now = Date.parse('2026-12-03T12:00:00Z');
type Candidate = BackendExecutionPipelineSnapshot['activeAwaitingSignals'][number];
function candidate(id:string, confidence:number, price=100):Candidate {
 return {signalId:id,symbol:'BTCUSDT',coinName:'Bitcoin',direction:'BUY',timeframe:'1h',
 entryPrice:100,entryZone:{low:99,high:101,midpoint:100,tolerancePct:1},
 stopLoss:95,takeProfits:[105,110,115],confidence,sourceModule:'AI_ENGINE',
 reason:'Synthetic fixture',isPrePump:false,holdUntilMaxTarget:false,createdAt:new Date(now-1000).toISOString(),
 evaluation:{signalId:id,symbol:'BTCUSDT',direction:'BUY',livePrice:price,inEntryZone:true,distanceToZonePct:0,state:'IN_ENTRY_ZONE',shouldAutoExecute:false,rationale:'fixture'}};
}
function snapshot(items:Candidate[]):BackendExecutionPipelineSnapshot {
 return {ok:true,generatedAt:new Date(now).toISOString(),activeAwaitingSignals:items} as BackendExecutionPipelineSnapshot;
}
test('only strongest in-zone card is shown; underlying queue remains intact',()=>{
 const items=[candidate('weaker',70),candidate('stronger',90),candidate('outside',99,102)];
 const snap=snapshot(items);
 assert.deepEqual(selectInZoneWorkspaceSignals(snap,now).map(x=>x.signalId),['stronger']);
 assert.equal(snap.activeAwaitingSignals.length,3);
});
test('rejects stale, unavailable and contradictory entry evaluations',()=>{
 assert.deepEqual(selectInZoneWorkspaceSignals(snapshot([candidate('old',90)]),now+60_001),[]);
 assert.deepEqual(selectInZoneWorkspaceSignals(null,now),[]);
 const c=candidate('bad',90); c.evaluation.signalId='other';
 assert.deepEqual(selectInZoneWorkspaceSignals(snapshot([c]),now),[]);
});
