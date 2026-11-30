import test from 'node:test';
import assert from 'node:assert/strict';
import {evaluateForexTechnicalResearch} from './forexTechnicalResearch';
import {type ForexCandle} from './forexResearchContracts';
const end=1800000000000,now=end+1000;
const bars=(tf:'15m'|'1h',step=0):ForexCandle[]=>{
 const width=tf==='15m'?900000:3600000;
 return Array.from({length:60},(_,i)=>{
  const close=1.1+i*step;
  return {pair:'EUR/USD',timeframe:tf,provider:'MASSIVE',basis:'MID',openedAtMs:end-(60-i)*width,closedAtMs:end-(59-i)*width,receivedAtMs:end-(59-i)*width+100,open:close,high:close+.0001,low:close-.0001,close,complete:true,synthetic:false};
 });
};
test('technical research labels confirmed closed range breaks without granting authority',()=>{
 const rows=bars('15m');
 rows[59]={...rows[59],open:1.1,high:1.1011,close:1.101};
 const result=evaluateForexTechnicalResearch('MARKET_STRUCTURE','EUR/USD',rows,[],now);
 assert.equal(result.bias,'BULLISH');assert.equal(result.publicationAllowed,false);assert.equal(result.executionAllowed,false);
 rows[59]={...rows[59],high:1.1001,low:1.0989,close:1.099};
 assert.equal(evaluateForexTechnicalResearch('MARKET_STRUCTURE','EUR/USD',rows,[],now).bias,'BEARISH');
 rows[59]={...rows[59],complete:false};
 assert.equal(evaluateForexTechnicalResearch('MARKET_STRUCTURE','EUR/USD',rows,[],now).bias,'NEUTRAL');
});
test('trend research requires validated higher timeframe and rejects mixed sources',()=>{
 const rows=bars('15m',.0001),higher=bars('1h',.0001);
 rows[59]={...rows[59],open:1.105,low:1.1045,close:1.1059};
 assert.equal(evaluateForexTechnicalResearch('TREND_PULLBACK','EUR/USD',rows,higher,now).bias,'BULLISH');
 assert.equal(evaluateForexTechnicalResearch('TREND_PULLBACK','EUR/USD',rows,[],now).reason,'HIGHER_WINDOW_UNAVAILABLE');
 assert.equal(evaluateForexTechnicalResearch('TREND_PULLBACK','EUR/USD',rows,higher.map(b=>({...b,provider:'TWELVE_DATA'})),now).reason,'HIGHER_WINDOW_UNAVAILABLE');
});
test('range research with no setup or trending prices abstains',()=>{
 for(const rows of [bars('15m'),bars('15m',.0001)]){
  const r=evaluateForexTechnicalResearch('RANGE_REVERSION','EUR/USD',rows,[],now);
  assert.equal(r.bias,'NEUTRAL');assert.equal(r.publicationAllowed,false);
 }
});
