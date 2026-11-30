import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { MARKET_ROADMAP } from './marketRoadmap';

test('roadmap preserves crypto-first phase order and future signal-only boundaries',()=>{
 assert.deepEqual(MARKET_ROADMAP.map(p=>p.id),['CRYPTO','FOREX','OPTIONS_BINARY']);
 assert.equal(MARKET_ROADMAP[0].release,'IN_DEVELOPMENT');
 for(const phase of MARKET_ROADMAP.slice(1)){
  assert.equal(phase.release,'NOT_RELEASED');
  assert.equal(phase.signalsOnly,true);
 }
 assert.ok(MARKET_ROADMAP.every(p=>p.liveExecutionAllowed===false));
});
test('both public landing views share one roadmap; no execution action or network request in component',()=>{
 for(const page of ['PublicHome','PremiumLanding']) {
  const source=fs.readFileSync(new URL('../pages/'+page+'.tsx',import.meta.url),'utf8');
  assert.match(source,/<MarketExpansionRoadmap \/>/);
 }
 const component=fs.readFileSync(new URL('../components/MarketExpansionRoadmap.tsx',import.meta.url),'utf8');
 assert.doesNotMatch(component,/<button|<a\s|<Link|fetch\(|apiFetch\(|\/api\//);
});
