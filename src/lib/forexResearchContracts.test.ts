import test from 'node:test';
import assert from 'node:assert/strict';
import {validateForexIntradayWindow,assessForexSignalDraft,type ForexCandle,type ForexResearchSignalDraft} from './forexResearchContracts';
const width=900000, start=1800000000000, now=start+20*width+1000;
const bars:ForexCandle[]=Array.from({length:20},(_,i)=>({pair:'EUR/USD',timeframe:'15m',provider:'MASSIVE',basis:'MID',openedAtMs:start+i*width,closedAtMs:start+(i+1)*width,receivedAtMs:start+(i+1)*width+100,open:1.1,high:1.102,low:1.099,close:1.101,complete:true,synthetic:false}));
test('candle window requires contiguous closed homogeneous observations without lookahead',()=>{
 const check=(rows:ForexCandle[])=>validateForexIntradayWindow(rows,'EUR/USD','15m',now);
 assert.equal(check(bars).ok,true);
 for(const patch of [{synthetic:true},{complete:false},{pair:'GBP/USD'},{basis:'BID'},{provider:'TWELVE_DATA'},{high:1.09},{receivedAtMs:now+1},{closedAtMs:now+1},{openedAtMs:start+1}] as Partial<ForexCandle>[]){
  assert.equal(check([...bars.slice(0,19),{...bars[19],...patch}]).ok,false);
 }
 assert.equal(check([...bars.slice(0,19),bars[18]]).ok,false);
 assert.equal(validateForexIntradayWindow(bars,'EUR/USD','15m',now+width).ok,false);
 assert.equal(validateForexIntradayWindow(bars,'EUR/USD','1d',now).ok,false);
});
const draft:ForexResearchSignalDraft={market:'FOREX',signalId:'fx-001',pair:'EUR/USD',timeframe:'1h',strategy:'TREND_PULLBACK',strategyVersion:'v1',issuedAtMs:now-1000,expiresAtMs:now+width,observationAtMs:now-2000,session:'LONDON',direction:'BUY',indicativeEntry:1.1,invalidation:1.098,target:1.104,evidenceRefs:['quote-a','quote-b']};
test('signal drafts remain non-publishable and non-executable even with valid structure',()=>{
 const result=assessForexSignalDraft(draft,now);
 assert.equal(result.valid,true);
 assert.equal(result.publicationAllowed,false);assert.equal(result.executionAllowed,false);
 assert.ok('riskPips' in result&&Math.abs(result.riskPips-20)<1e-8);
 assert.equal(assessForexSignalDraft({...draft,direction:'SELL',invalidation:1.102,target:1.096},now).valid,true);
 for(const patch of [{target:1.09},{invalidation:1.102},{expiresAtMs:now},{issuedAtMs:now+1},{observationAtMs:now},{evidenceRefs:['a','a']},{evidenceRefs:['a']},{indicativeEntry:NaN},{session:'INVALID'},{strategy:'UNKNOWN'}] as Partial<ForexResearchSignalDraft>[]){
  const denied=assessForexSignalDraft({...draft,...patch},now);assert.equal(denied.valid,false);assert.equal(denied.publicationAllowed,false);
 }
});
