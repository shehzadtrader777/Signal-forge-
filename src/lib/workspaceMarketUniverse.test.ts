import test from 'node:test';
import assert from 'node:assert/strict';
import { rankDisplayCoins } from './workspaceMarketUniverse';
import type { CoinMeta,TickerSnapshot } from './marketData';
const coin=(symbol:string):CoinMeta=>({symbol,baseAsset:symbol.replace('USDT',''),name:symbol,referencePrice:1,dailyVolatility:0.1});
const tick=(symbol:string,volume24hUsd:number,isLiveWs=true):TickerSnapshot=>({symbol,baseAsset:symbol.replace('USDT',''),name:symbol,price:1,change24hPercent:0,high24h:2,low24h:0.5,volume24hUsd,isLiveWs});
test('verified spot volumes rank highest first; simulated assets are excluded',()=>{
 const coins=[coin('BTCUSDT'),coin('ETHUSDT'),coin('SOLUSDT')];
 const tickers={BTCUSDT:tick('BTCUSDT',10),ETHUSDT:tick('ETHUSDT',20),SOLUSDT:tick('SOLUSDT',99,false)};
 assert.deepEqual(rankDisplayCoins(coins,tickers,coins).map(c=>c.symbol),['ETHUSDT','BTCUSDT']);
});
test('display cap never exceeds 20 and absent feed returns explicit reference universe',()=>{
 const coins=Array.from({length:25},(_,i)=>coin('ASSET'+i+'USDT'));
 const tickers=Object.fromEntries(coins.map((c,i)=>[c.symbol,tick(c.symbol,i+1)]));
 assert.equal(rankDisplayCoins(coins,tickers,coins,100).length,20);
 assert.equal(rankDisplayCoins(coins,{},coins.slice(0,2)).length,2);
});
