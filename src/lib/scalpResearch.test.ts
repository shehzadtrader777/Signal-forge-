import test from 'node:test';
import assert from 'node:assert/strict';
import {WATCH_INTERVALS,WATCH_INTERVAL_MS,bybitWatchInterval,nextWatchClose,inspectScalpCandles,combineScalpObservations,type ScalpInterval,type ScalpVenue} from './scalpResearch';
const close=1800057600000; // aligned midnight UTC for all watch intervals
function fixture(venue:ScalpVenue,tf:ScalpInterval,pattern:'WATCH'|'BREAK'|'NONE'='WATCH'){
 const width=WATCH_INTERVAL_MS[tf],end=Math.floor(close/width)*width;
 return Array.from({length:22},(_,i)=>{
  const start=end+(i-21)*width,last=i===20,price=last?(pattern==='BREAK'?103:pattern==='WATCH'?101.9:100):100;
  const open=100,high=last&&pattern==='BREAK'?104:102,low=98,volume=last&&pattern!=='NONE'?160:100;
  return venue==='BINANCE'?[start,open,high,low,price,1,start+width-1,volume]:[start,open,high,low,price,1,volume];
 });
}
test('all seven intervals use exact UTC candle boundaries and provider mappings',()=>{
 assert.deepEqual(WATCH_INTERVALS.map(bybitWatchInterval),['1','3','5','15','60','240','D']);
 for(const tf of WATCH_INTERVALS){
  const end=Math.floor(close/WATCH_INTERVAL_MS[tf])*WATCH_INTERVAL_MS[tf],now=end+2000;
  assert.equal(nextWatchClose(tf,now),end+WATCH_INTERVAL_MS[tf]);
  const a=inspectScalpCandles('BINANCE',tf,fixture('BINANCE',tf),now),b=inspectScalpCandles('BYBIT',tf,fixture('BYBIT',tf).reverse(),now);
  assert.ok(a&&b);assert.equal(a.closedAtMs,end);
  const r=combineScalpObservations(tf,a,b);assert.equal(r.status,'WATCH_ONLY');assert.equal(r.publicationAllowed,false);assert.equal(r.executionAllowed,false);
 }
});
test('closed patterns and disagreement never grant publication; malformed or stale windows abstain',()=>{
 const tf='1m',now=close+2000;
 const a=inspectScalpCandles('BINANCE',tf,fixture('BINANCE',tf,'BREAK'),now);
 const b=inspectScalpCandles('BYBIT',tf,fixture('BYBIT',tf,'BREAK'),now);
 assert.equal(combineScalpObservations(tf,a,b).status,'CLOSED_PATTERN_RESEARCH');
 assert.equal(combineScalpObservations(tf,a,inspectScalpCandles('BYBIT',tf,fixture('BYBIT',tf,'NONE'),now)).status,'DISAGREEMENT');
 assert.equal(combineScalpObservations(tf,a,null).status,'DATA_UNAVAILABLE');
 const rows=fixture('BINANCE',tf);
 assert.equal(inspectScalpCandles('BINANCE',tf,rows.slice(0,-1),now+60000),null);
 assert.equal(inspectScalpCandles('BINANCE',tf,rows.filter((_,i)=>i!==5),now),null);
 assert.equal(inspectScalpCandles('BINANCE',tf,[...rows,rows[0]],now),null);
 const bad=rows.map((r,i)=>i===20?r.map((v,j)=>j===6?Number(v)+1:v):r);
 assert.equal(inspectScalpCandles('BINANCE',tf,bad,now),null);
});
