import type { CoinMeta, TickerSnapshot } from './marketData';
/** Display universe only; does not enlarge provider permissions or execution scope. */
export function rankDisplayCoins(coins: readonly CoinMeta[], tickers: Record<string,TickerSnapshot>, fallback: readonly CoinMeta[], limit=20): CoinMeta[] {
 const seen=new Set<string>();
 const verified=coins.filter(c=>{
   if(seen.has(c.symbol)||! /^[A-Z0-9]+USDT$/.test(c.symbol))return false;
   seen.add(c.symbol);
   const t=tickers[c.symbol];
   return t?.symbol===c.symbol && t.isLiveWs===true && Number.isFinite(t.price) && t.price>0 &&
     Number.isFinite(t.volume24hUsd) && t.volume24hUsd>0 && Number.isFinite(t.change24hPercent);
 }).sort((a,b)=>tickers[b.symbol].volume24hUsd-tickers[a.symbol].volume24hUsd||a.symbol.localeCompare(b.symbol));
 return (verified.length?verified:[...fallback]).slice(0,Math.min(20,Math.max(1,Math.floor(limit))));
}
