import {auditNewsStudyCoverage,summarizeNewsSpreadSensitivity} from './forexNewsStudyDiagnostics';
import {evaluateOfflineNewsEnvelope} from './forexNewsStudyEnvelope';
import test from 'node:test';
import assert from 'node:assert/strict';
import {runNewsHistoricalStudy,type NewsHistoricalEvent,type NewsStudyConfig} from './forexNewsHistoricalStudy';
const day=86400000,start=1800000000000;
const cfg:NewsStudyConfig={pair:'EUR/USD',horizonMs:60000,trainUntilMs:start+12*day,calibrationUntilMs:start+18*day,testUntilMs:start+24*day,minTrain:12,minCalibration:6,minTest:6,minBucket:3,flatPips:1};
const rows:NewsHistoricalEvent[]=Array.from({length:24},(_,i)=>{
 const t=start+i*day+3600000,category=i%3;
 const move=category===0?.001:category===1?-.001:0;
 return {eventId:'fixture-'+i,pair:'EUR/USD',eventType:'CPI_MM',scheduledAtMs:t,releasedAtMs:t,featureAsOfMs:t-600000,featureReceivedAtMs:t-599000,featureModelFitThroughMs:t-86400000,feature:category===0?'INFLATION_NOWCAST_HOT':category===1?'INFLATION_NOWCAST_COOL':'INFLATION_NOWCAST_NEUTRAL',featureEvidenceId:'feature-'+i,horizonMs:60000,before:{atMs:t-1000,receivedAtMs:t-900,bid:1.09995,ask:1.10005},after:{atMs:t+60000,receivedAtMs:t+60100,bid:1.09995+move,ask:1.10005+move},quoteSource:'MASSIVE',provenance:'SYNTHETIC_FIXTURE'};
});
test('chronological fixture study calibrates against a training-only baseline and never publishes',()=>{
 const r=runNewsHistoricalStudy(rows,cfg);
 assert.equal(r.ok,true);
 if(!r.ok)return;
 assert.deepEqual(r.counts,{train:12,calibration:6,test:6});
 assert.equal(r.provenance,'SYNTHETIC_FIXTURE');
 assert.equal(r.selectedShrinkageWeight,1);
 assert.ok(r.testBrier<r.baselineBrier);
 assert.equal(r.publicationAllowed,false);assert.equal(r.executionAllowed,false);
 for(const c of r.reliability)assert.equal(c.bins.reduce((s,b)=>s+b.count,0),6);
 const changed=rows.map((x,i)=>i<18?x:{...x,after:{...x.after,bid:1.1,ask:1.1001}});
 const other=runNewsHistoricalStudy(changed,cfg);
 assert.equal(other.ok,true);
 if(other.ok){assert.equal(other.selectedShrinkageWeight,r.selectedShrinkageWeight);assert.equal(other.calibrationBrier,r.calibrationBrier);}
});
test('event study denies lookahead, duplicate events, mixed source and sample shortages',()=>{
 const patches:Partial<NewsHistoricalEvent>[]=[{eventId:rows[1].eventId},{releasedAtMs:rows[1].releasedAtMs},{featureReceivedAtMs:rows[0].releasedAtMs},{featureModelFitThroughMs:rows[0].featureAsOfMs},{before:{...rows[0].before,receivedAtMs:rows[0].releasedAtMs}},{quoteSource:'TWELVE_DATA'},{provenance:'UNVERIFIED_HISTORICAL'},{after:{...rows[0].after,receivedAtMs:cfg.trainUntilMs}}];
 for(const patch of patches)assert.equal(runNewsHistoricalStudy([{...rows[0],...patch},...rows.slice(1)],cfg).ok,false);
 assert.equal(runNewsHistoricalStudy(rows.slice(0,23),cfg).ok,false);
});

test('offline news envelope accepts only the documented shape and returns aggregate data',()=>{
 const envelope={schemaVersion:1,config:cfg,events:rows};
 const r=evaluateOfflineNewsEnvelope(envelope);assert.equal(r.ok,true);
 if(r.ok){assert.equal(r.provenance,'SYNTHETIC_FIXTURE');assert.equal(r.publicationAllowed,false);}
 assert.doesNotMatch(JSON.stringify(r),/fixture-0|feature-0/);
 for(const invalid of [null,[],{...envelope,schemaVersion:2},{...envelope,extra:'not permitted'},{...envelope,config:{...cfg,minTrain:'12'}},{...envelope,events:[null]},{...envelope,events:[{...rows[0],extra:'unexpected'}]},{...envelope,events:[{...rows[0],before:{...rows[0].before,bid:'1.1'}}]}]){
  const denied=evaluateOfflineNewsEnvelope(invalid);assert.equal(denied.ok,false);assert.equal(denied.publicationAllowed,false);
 }
});

test('expected inventory comparison counts missing releases and rejects mismatches',()=>{
 const expected=rows.map(({eventId,scheduledAtMs,releasedAtMs})=>({eventId,scheduledAtMs,releasedAtMs}));
 const full=auditNewsStudyCoverage(rows,expected,cfg);
 assert.equal(full.ok,true);if(full.ok){assert.equal(full.complete,true);assert.equal(full.coverage,1);}
 const missing=auditNewsStudyCoverage(rows.slice(0,23),expected,cfg);
 assert.equal(missing.ok,true);if(missing.ok){assert.equal(missing.complete,false);assert.equal(missing.missing,1);assert.equal(missing.partitions[2].missing,1);}
 assert.equal(auditNewsStudyCoverage(rows,expected.slice(0,23),cfg).ok,false);
 assert.equal(auditNewsStudyCoverage(rows,[...expected,expected[0]],cfg).ok,false);
 assert.equal(auditNewsStudyCoverage(rows.map((r,i)=>i===0?{...r,scheduledAtMs:r.scheduledAtMs-1000}:r),expected,cfg).ok,false);
});
test('held-out endpoint spread diagnostics do not confuse midpoint moves with executable outcomes',()=>{
 const r=summarizeNewsSpreadSensitivity(rows,cfg);
 assert.equal(r.ok,true);if(!r.ok)return;
 assert.equal(r.testEvents,6);assert.equal(r.upMid,2);assert.equal(r.downMid,2);assert.equal(r.upBeyondSpread,2);assert.equal(r.downBeyondSpread,2);
 assert.ok(Math.abs(r.meanBeforeSpreadPips-1)<1e-8);
 const wide=rows.map((r,i)=>i<18?r:{...r,after:{...r.after,bid:r.after.bid-.002,ask:r.after.ask+.002}});
 const w=summarizeNewsSpreadSensitivity(wide,cfg);assert.equal(w.ok,true);
 if(w.ok){assert.equal(w.upMid,2);assert.equal(w.downMid,2);assert.equal(w.upBeyondSpread,0);assert.equal(w.downBeyondSpread,0);assert.equal(w.publicationAllowed,false);assert.equal(w.executionAllowed,false);}
 assert.equal(summarizeNewsSpreadSensitivity(rows.slice(0,23),cfg).ok,false);
});

test('version 2 offline reports require complete event coverage and attach held-out spreads',()=>{
 const expectedEvents=rows.map(({eventId,scheduledAtMs,releasedAtMs})=>({eventId,scheduledAtMs,releasedAtMs}));
 const envelope={schemaVersion:2,config:cfg,events:rows,expectedEvents};
 const report=evaluateOfflineNewsEnvelope(envelope);
 assert.equal(report.ok,true);
 assert.ok('coverage' in report&&report.coverage.complete);
 assert.ok('spreads' in report&&report.spreads.testEvents===6);
 assert.ok('independentEvidenceVerified' in report&&report.independentEvidenceVerified===false);
 assert.equal(report.publicationAllowed,false);assert.equal(report.executionAllowed,false);
 assert.doesNotMatch(JSON.stringify(report),/fixture-0|feature-0/);
 const incomplete=evaluateOfflineNewsEnvelope({...envelope,events:rows.slice(0,23)});
 assert.equal(incomplete.ok,false);
 assert.equal(incomplete.reason,'INCOMPLETE_EVENT_COVERAGE');
 assert.ok('coverage' in incomplete&&incomplete.coverage.missing===1);
 assert.equal('testBrier' in incomplete,false);
 for(const invalid of [{...envelope,expectedEvents:[]},{...envelope,expectedEvents:[{...expectedEvents[0],unexpected:true}]},{...envelope,expectedEvents:expectedEvents.slice(1)}]){
  assert.equal(evaluateOfflineNewsEnvelope(invalid).ok,false);
 }
 const historical=rows.map(r=>({...r,provenance:'UNVERIFIED_HISTORICAL'}));
 assert.equal(evaluateOfflineNewsEnvelope({schemaVersion:1,config:cfg,events:historical}).ok,false);
 const unverified=evaluateOfflineNewsEnvelope({...envelope,events:historical});
 assert.equal(unverified.ok,true);
 assert.ok('independentEvidenceVerified' in unverified&&unverified.independentEvidenceVerified===false);
});
