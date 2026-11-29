import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizePublicSpotTicker } from './publicSpotTickerAdapters';
import { selectTrustedMarketQuote } from './trustedMarketSourceArbiter';
const now = 1800000000000;
const bybit = { topic:'tickers.BTCUSDT', type:'snapshot', ts:now-100, data:{symbol:'BTCUSDT',lastPrice:'100',bid1Price:'99',ask1Price:'101'} };
const okx = { arg:{channel:'tickers',instId:'BTC-USDT'},data:[{instType:'SPOT',instId:'BTC-USDT',last:'100',bidPx:'99',askPx:'101',ts:String(now-100)}] };
test('normalizes documented spot snapshots for research with no execution authority',()=>{
  const a=normalizePublicSpotTicker('BYBIT_WS',bybit,'BTCUSDT',now);
  const b=normalizePublicSpotTicker('OKX_WS',okx,'BTCUSDT',now);
  assert.ok(a && b);
  assert.equal(a.priceUsd,100);
  assert.equal(b.provider,'OKX_WS');
  assert.equal(selectTrustedMarketQuote([a,b],now,'BTCUSDT','EXECUTION').canUseForExecution,false);
});
test('rejects stale, future, wrong pair, delta, malformed, inverted or non-spot frames',()=>{
  for(const f of [null,{...bybit,ts:now-5001},{...bybit,ts:now+1},{...bybit,type:'delta'},{...bybit,topic:'tickers.ETHUSDT'},{...bybit,data:{...bybit.data,lastPrice:'Infinity'}},{...bybit,data:{...bybit.data,bid1Price:'102'}}]) {
    assert.equal(normalizePublicSpotTicker('BYBIT_WS',f,'BTCUSDT',now),null);
  }
  assert.equal(normalizePublicSpotTicker('OKX_WS',{...okx,data:[{...okx.data[0],instType:'SWAP'}]},'BTCUSDT',now),null);
  assert.equal(normalizePublicSpotTicker('OKX_WS',okx,'ETHUSDT',now),null);
});
