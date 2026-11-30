import test from 'node:test';
import assert from 'node:assert/strict';
import {prepareNewsScenarios,assessCpiReleasePair,measureNewsReaction,type ScheduledNews,type ReleasedNews} from './forexNewsImpactResearch';
const t=1800000000000;
const h:ScheduledNews={id:'cpi',currency:'USD',type:'CPI_MM',referencePeriod:'2026-12',scheduledAtMs:t,snapshotAtMs:t-600000,consensus:.2,unit:'PERCENTAGE_POINTS',impact:'HIGH',source:'LICENSED_CALENDAR'};
const c:ScheduledNews={...h,id:'core',type:'CORE_CPI_MM'};
const a:ReleasedNews={eventId:h.id,currency:h.currency,type:h.type,referencePeriod:h.referencePeriod,unit:h.unit,actual:.3,releasedAtMs:t,receivedAtMs:t+100,source:'OFFICIAL_RELEASE',vintage:'FIRST_RELEASE'};
const b:ReleasedNews={...a,eventId:c.id,type:c.type};
test('pre-release CPI scenarios respect quote/base orientation without forecasting the actual',()=>{
 const r=prepareNewsScenarios('EUR/USD',h,t-1000,'INFLATION_SENSITIVE');
 assert.deepEqual(r.scenarios.map(s=>s.conditionalBias),['BEARISH','NEUTRAL','BULLISH']);
 assert.equal(r.bias,'NEUTRAL');assert.equal(r.publicationAllowed,false);assert.equal(r.executionAllowed,false);
 assert.equal(prepareNewsScenarios('USD/JPY',h,t-1000,'INFLATION_SENSITIVE').scenarios[0].conditionalBias,'BULLISH');
 for(const [e,now] of [[h,t],[{...h,snapshotAtMs:t-1},t-1000],[{...h,type:'NFP'},t-1000]] as [ScheduledNews,number][]){
  assert.equal(prepareNewsScenarios('EUR/USD',e,now,'INFLATION_SENSITIVE').scenarios.length,0);
 }
});
test('headline and core require aligned surprises and first-release evidence',()=>{
 const check=(x:ReleasedNews,y:ReleasedNews,now=t+1000)=>assessCpiReleasePair('EUR/USD',h,c,x,y,now,'INFLATION_SENSITIVE',false);
 assert.equal(check(a,b).bias,'BEARISH');assert.equal(check({...a,actual:.1},{...b,actual:.1}).bias,'BULLISH');
 for(const [x,y,now] of [[a,{...b,actual:.1},t+1000],[a,b,t-1],[a,{...b,eventId:'wrong'},t+1000],[a,{...b,referencePeriod:'2026-11'},t+1000],[a,{...b,receivedAtMs:t+2000},t+1000],[a,b,t+300001]] as [ReleasedNews,ReleasedNews,number][]){
  const r=check(x,y,now);assert.equal(r.bias,'NEUTRAL');assert.equal(r.publicationAllowed,false);
 }
 assert.equal(assessCpiReleasePair('EUR/USD',h,c,a,b,t+1000,'UNCERTAIN',false).bias,'NEUTRAL');
 assert.equal(assessCpiReleasePair('EUR/USD',h,c,a,b,t+1000,'INFLATION_SENSITIVE',true).bias,'NEUTRAL');
});
test('reaction windows cannot use future or post-release samples as pre-release baseline',()=>{
 const before={atMs:t-1000,mid:1.1},after={atMs:t+60000,mid:1.099};
 const r=measureNewsReaction('EUR/USD',t,before,after,t+60000,60000);
 assert.equal(r.ok,true);if(r.ok)assert.ok(Math.abs(r.movePips+10)<1e-8);
 assert.equal(measureNewsReaction('EUR/USD',t,before,after,t+1000,60000).ok,false);
 assert.equal(measureNewsReaction('EUR/USD',t,{...before,atMs:t},after,t+60000,60000).ok,false);
});
