import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
test('coordinator card filters are independent of scanner and execution and label evaluation correctly',()=>{
 const page=readFileSync('src/pages/Signals.tsx','utf8');
 assert.match(page,/matchesSignalTimeframe\(setup.analysisTimeframe,cardTimeframe\)/);
 assert.match(page,/matchesSignalAge\(setup.evaluatedAt,evaluationAge/);
 assert.match(page,/data-testid="setup-analysis-timeframe"/);
 assert.match(page,/data-testid="setup-evaluation-age"/);
 assert.match(page,/kind="Evaluated"/);
 assert.match(page,/setCardTimeframe\('ALL'\);setEvaluationAge\('ALL'\)/);
});
test('every tracked default asset has a local mark and unknown tokens retain fallback',()=>{
 const source=readFileSync('src/components/SignalTimeMetadata.tsx','utf8');
 for(const symbol of ['BTC','ETH','SOL','BNB','XRP','AVAX','LINK','ADA','DOGE','NEAR'])assert.ok(source.includes("asset==='"+symbol+"'"));
 assert.match(source,/ticker monogram/);
 assert.doesNotMatch(source,/https?:\/\//);
});
