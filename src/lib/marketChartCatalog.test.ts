import test from 'node:test';
import assert from 'node:assert/strict';
import { NON_CRYPTO_CHARTS,findNonCryptoChart } from './marketChartCatalog';
test('non-crypto selections retain exact market and instrument identity',()=>{
 assert.equal(findNonCryptoChart('FX:EUR/USD')?.label,'EUR/USD');
 assert.equal(findNonCryptoChart('STOCK:NVDA')?.market,'Stocks');
 assert.equal(findNonCryptoChart('FX:NVDA'),null);
 assert.equal(findNonCryptoChart('BTCUSDT'),null);
 assert.equal(new Set(NON_CRYPTO_CHARTS.map(a=>a.id)).size,NON_CRYPTO_CHARTS.length);
});
