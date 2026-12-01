import test from 'node:test';
import assert from 'node:assert/strict';
import { FOREX_POLICY, FOREX_AGENTS, FOREX_PROVIDERS, FOREX_STRATEGIES, forexPipSize, assessForexResearchQuotes, type ForexObservation } from './forexResearchBlueprint';
const now=1800000000000;
const a:ForexObservation={pair:'EUR/USD',provider:'MASSIVE',observedAtMs:now-1000,bid:1.1000,ask:1.1001,synthetic:false};
const b:ForexObservation={...a,provider:'TWELVE_DATA'};
test('Forex remains inactive and signals only',()=>{
 assert.equal(FOREX_POLICY.release,'NOT_RELEASED');
 assert.equal(FOREX_POLICY.signalsOnly,true);
 for(const key of ['brokerConnectionAllowed','ordersAllowed','fundsAllowed','publicationEnabled'] as const)assert.equal(FOREX_POLICY[key],false);
 assert.equal(FOREX_STRATEGIES.length,6);assert.equal(FOREX_AGENTS.length,9);assert.equal(FOREX_PROVIDERS.length,6);
 assert.equal(forexPipSize('EUR/USD'),0.0001);assert.equal(forexPipSize('USD/JPY'),0.01);
});
test('Forex quote parity denies incomplete, stale, synthetic, crossed or divergent observations',()=>{
 const check=(quotes:ForexObservation[])=>assessForexResearchQuotes('EUR/USD',quotes,now);
 assert.deepEqual(check([a,b]),{researchEligible:true,reason:'OBSERVATIONAL_PARITY_ONLY',publicationAllowed:false,executionAllowed:false});
 for(const quotes of [[a],[a,a],[a,{...b,observedAtMs:now-16000}],[a,{...b,observedAtMs:now+1}],[a,{...b,synthetic:true}],[a,{...b,bid:1.2,ask:1.1}],[a,{...b,bid:1.101,ask:1.1011}],[a,{...b,ask:1.101}],[a,{...b,observedAtMs:now-7000}]]){
  const result=check(quotes);assert.equal(result.researchEligible,false);assert.equal(result.publicationAllowed,false);assert.equal(result.executionAllowed,false);
 }
});
