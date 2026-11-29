import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SmartMarketDataRouter, type ExchangeFeedSnapshot } from './smartMarketDataRouter';
import type { CoinGeckoMarketClient } from './coinGeckoClient';
const NOW=1800000000000;
const disabledCg={getSanitizedStatus:()=>({configured:false})} as unknown as CoinGeckoMarketClient;
const snapshot:ExchangeFeedSnapshot={symbol:'BTCUSDT',price:100,change24hPercent:0,volume24hUsd:1000,updatedAtMs:NOW-100,source:'binance_ws'};
test('router rejects wrong pair and future timestamps in quote and status',async()=>{
  for(const feed of [{...snapshot,symbol:'ETHUSDT'},{...snapshot,updatedAtMs:NOW+1},{...snapshot,updatedAtMs:Infinity}]){
    const router=new SmartMarketDataRouter({coinGeckoClient:disabledCg,nowFn:()=>NOW,getExchangeFeed:()=>feed});
    assert.equal((await router.getQuote('BTCUSDT')).executionAllowed,false);
    assert.equal(router.getStatus().executionAllowed,false);
  }
});
test('execution quote is revalidated after the source disappears or ages',async()=>{
  let now=NOW;let feed:ExchangeFeedSnapshot|null=snapshot;
  const router=new SmartMarketDataRouter({coinGeckoClient:disabledCg,nowFn:()=>now,getExchangeFeed:()=>feed,maxExecutableAgeMs:5000,routeCacheTtlMs:10000});
  assert.equal((await router.getQuote('BTCUSDT')).executionAllowed,true);
  now+=5001;
  assert.equal((await router.getQuote('BTCUSDT')).executionAllowed,false);
  feed=null;
  assert.equal((await router.getQuote('BTCUSDT',{bypassCache:true})).executionAllowed,false);
});
test('reference fallback policy is isolated across cache and concurrent calls',async()=>{
  const router=new SmartMarketDataRouter({coinGeckoClient:disabledCg,nowFn:()=>NOW,getExchangeFeed:()=>null,getCmcReference:()=>({symbol:'BTCUSDT',priceUsd:100,change24hPercent:0,marketCapUsd:1000,volume24hUsd:100,updatedAtMs:NOW-100,source:'cmc_api'})});
  const [reference,strict]=await Promise.all([router.getQuote('BTCUSDT'),router.getQuote('BTCUSDT',{allowReferenceFallback:false})]);
  assert.equal(reference.provider,'coinmarketcap');assert.equal(reference.executionAllowed,false);
  assert.equal(strict.provider,'none');
  assert.equal((await router.getQuote('BTCUSDT',{allowReferenceFallback:false})).provider,'none');
});
