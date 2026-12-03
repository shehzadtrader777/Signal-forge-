import {test} from 'node:test';
import assert from 'node:assert/strict';
import {parseResearchSpotQuote,isResearchSetupInZone} from './researchSpotQuotes';
import type {ClosedResearchSetup} from './closedResearchSetups';
const now=1800000000000;
const quote={symbol:'BTCUSDT',price:100,provider:'binance_spot_ws',provenance:'LIVE_EXCHANGE',dataQuality:'LIVE',fetchStatus:'OK_LIVE_EXCHANGE',sourceTimestampIso:new Date(now-1000).toISOString()};
const setup={signal:{symbol:'BTCUSDT'},observedAtMs:now-5000,entryZone:{low:99,high:101}} as ClosedResearchSetup;
test('only exact fresh exchange observation can activate research zone',()=>{
 const fresh=parseResearchSpotQuote({ok:true,quote},'BTCUSDT',now);
 assert.ok(fresh);assert.equal(isResearchSetupInZone(setup,fresh,now),true);
 assert.equal(isResearchSetupInZone(setup,{...fresh,price:102},now),false);
 assert.equal(isResearchSetupInZone(setup,fresh,now+21000),false);
 assert.equal(isResearchSetupInZone(setup,{...fresh,observedAtMs:now-6000},now),false);
});
test('no aggregator, stale, cached, wrong-pair or future quote activates research',()=>{
 for(const override of [{provider:'coingecko'},{provider:'coinmarketcap'},{symbol:'ETHUSDT'},{dataQuality:'CACHED'},{provenance:'CACHED_EXCHANGE'},{sourceTimestampIso:new Date(now-21000).toISOString()},{sourceTimestampIso:new Date(now+1).toISOString()},{price:0}]){
 assert.equal(parseResearchSpotQuote({ok:true,quote:{...quote,...override}},'BTCUSDT',now),null);
 }
});
