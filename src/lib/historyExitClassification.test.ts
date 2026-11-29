import {test} from 'node:test';
import assert from 'node:assert/strict';
import {classifyStopLevel,classifyPositionHistory,classifyPinnedHistory} from './historyExitClassification';
test('stop mechanisms use recorded stop levels, never profit sign',()=>{
 assert.equal(classifyStopLevel('BUY',100,95,95),'SL');
 assert.equal(classifyStopLevel('BUY',100,95,97),'TRAIL_SL');
 assert.equal(classifyStopLevel('BUY',100,95,100),'BREAK_EVEN');
 assert.equal(classifyStopLevel('SELL',100,105,103),'TRAIL_SL');
 assert.equal(classifyStopLevel('BUY',100,95,NaN),null);
 assert.equal(classifyPositionHistory({status:'CLOSED_TP'}).exitReason,'OTHER');
 assert.equal(classifyPositionHistory({status:'CLOSED_TP',recordedCloseReason:'TRAIL_SL'}).exitReason,'TRAIL_SL');
 assert.equal(classifyPositionHistory({status:'OPEN',entrySourceReason:'Sentinel PREEMPTIVE_HEDGE_SHORT: fixture'}).hedge,true);
 assert.equal(classifyPositionHistory({status:'OPEN',entrySourceReason:'ordinary short'}).hedge,false);
 assert.equal(classifyPinnedHistory({status:'SL_STOPPED',signal:{direction:'BUY',entryPrice:100,stopLoss:95},trailingStopLoss:100}),'BREAK_EVEN');
});
