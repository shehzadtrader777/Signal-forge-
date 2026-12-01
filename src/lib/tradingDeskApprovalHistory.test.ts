import test from 'node:test';
import assert from 'node:assert/strict';
import {projectDeskApprovalHistory} from './tradingDeskApprovalHistory';
import {signalAgeLabel} from './signalTimeMetadata';
const now=Date.parse('2026-11-30T20:00:00Z');
const record={signalId:'approved-1',symbol:'BTC/USDT',side:'BUY',timeframe:'15m',strategyName:'Range research',approvalStatus:'APPROVED_PUBLIC',revokedAtIso:null,suspensionReason:null,createdAtIso:'2026-11-30T19:00:00Z',approvedAtIso:'2026-11-30T19:05:00Z',canTriggerLiveOrders:false,entryPrice:123,confidencePct:99,approvedBy:'private-operator'};
const feed={ok:true,feed:{publicSignalIsDisplayOnly:true,canTriggerLiveOrders:false,publicPublicationEnabled:true,autoSuspended:false,eligibleForPublicDisplay:true,signals:[record]}};
test('desk projects only matching public approvals as history without entry or operator data',()=>{
 const r=projectDeskApprovalHistory(feed,['BTCUSDT'],'15m',now);
 assert.equal(r.status,'APPROVAL_HISTORY_ONLY');assert.equal(r.records.length,1);
 assert.equal(r.activeSignalAllowed,false);assert.equal(r.executionAllowed,false);
 assert.deepEqual(r.records[0],{signalId:'approved-1',symbol:'BTCUSDT',interval:'15m',side:'BUY',strategyName:'Range research',createdAtIso:record.createdAtIso,approvedAtIso:record.approvedAtIso});
 assert.equal(projectDeskApprovalHistory(feed,['ETHUSDT'],'15m',now).records.length,0);
 assert.equal(projectDeskApprovalHistory(feed,['BTCUSDT'],'1m',now).records.length,0);
});
test('withheld, invalid, revoked or future approval records cannot appear',()=>{
 for(const patch of [{publicPublicationEnabled:false},{autoSuspended:true},{eligibleForPublicDisplay:false},{canTriggerLiveOrders:true}]){
  assert.equal(projectDeskApprovalHistory({...feed,feed:{...feed.feed,...patch}},['BTCUSDT'],'15m',now).records.length,0);
 }
 for(const patch of [{approvalStatus:'PENDING'},{revokedAtIso:record.approvedAtIso},{suspensionReason:'suspended'},{approvedAtIso:'2026-12-01T00:00:00Z'},{canTriggerLiveOrders:true}]){
  assert.equal(projectDeskApprovalHistory({...feed,feed:{...feed.feed,signals:[{...record,...patch}]}},['BTCUSDT'],'15m',now).records.length,0);
 }
 assert.equal(projectDeskApprovalHistory({...feed,feed:{...feed.feed,signals:[record,record]}},['BTCUSDT'],'15m',now).status,'INVALID_FEED');
});

test('desk labels real creation and approval times separately, including just-now and elapsed minutes',()=>{
 const recent={...record,createdAtIso:new Date(now-600000).toISOString(),approvedAtIso:new Date(now-300000).toISOString()};
 const result=projectDeskApprovalHistory({...feed,feed:{...feed.feed,signals:[recent]}},['BTCUSDT'],'15m',now);
 assert.equal(result.records.length,1);
 assert.equal(signalAgeLabel(result.records[0].createdAtIso,now),'10m ago');
 assert.equal(signalAgeLabel(result.records[0].approvedAtIso,now),'5m ago');
 assert.equal(signalAgeLabel(new Date(now-1000).toISOString(),now),'Just now');
 assert.equal(result.activeSignalAllowed,false);
});
