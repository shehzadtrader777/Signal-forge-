import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
test('freqtrade cannot relabel Binance quotes or use spot fallback for futures',()=>{
 const server=readFileSync('server.ts','utf8');
 assert.match(server,/rawExchange !== 'binance'/);
 assert.match(server,/marketType === 'SPOT' && spotEntry\?\.source === 'binance_spot'/);
 assert.match(server,/openPos.exchange!=='binance'/);
 assert.match(server,/verifiedLivePrices\['binance:SPOT:'\+sym\]/);
 assert.match(server,/verifiedLivePrices\['binance:FUTURES:'\+sym\]/);
 const core=readFileSync('src/lib/freqtradeCoreServer.ts','utf8');
 assert.ok(core.includes('priceBySymbol[`\${row.exchange}:\${row.market_type}:\${compactKey}`]'.replaceAll('\\','')));
});
