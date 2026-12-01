import {test} from 'node:test';
import assert from 'node:assert/strict';
import {inferSignalTimeframe,signalAgeLabel,matchesSignalAge,matchesSignalTimeframe} from './signalTimeMetadata';
test('timeframe and age metadata never invent missing values',()=>{
 const series=(step:number)=>Array.from({length:5},(_,i)=>({time:1700000000+i*step}));
 assert.equal(inferSignalTimeframe(series(900)),'15m');
 assert.equal(inferSignalTimeframe(series(14400)),'4h');
 assert.equal(inferSignalTimeframe(series(60)),undefined);
 assert.equal(matchesSignalTimeframe(undefined,'1h'),false);
 assert.equal(matchesSignalTimeframe(undefined,'UNKNOWN'),true);
 const now=1800000000000,stamp=new Date(now-300000).toISOString();
 assert.equal(signalAgeLabel(stamp,now),'5m ago');
 assert.equal(matchesSignalAge(stamp,'15M',now),true);
 assert.equal(matchesSignalAge(stamp,'15M',now+900000),false);
 assert.equal(signalAgeLabel(new Date(now+1000).toISOString(),now),'Time unavailable');
});
