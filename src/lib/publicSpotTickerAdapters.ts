import type { MarketQuote } from './trustedMarketSourceArbiter';

/** Public SPOT ticker snapshots only. No network, credentials or execution authority.
 * Caller must bind the provider to its trusted public SPOT subscription.
 * Docs: https://bybit-exchange.github.io/docs/v5/websocket/public/ticker
 * https://www.okx.com/docs-v5/en/ (WS Tickers channel).
 */
type Provider = 'BYBIT_WS' | 'OKX_WS';
type RecordLike = Record<string, unknown>;
const obj = (x: unknown): RecordLike | null => x !== null && typeof x === 'object' && !Array.isArray(x) ? x as RecordLike : null;
const decimal = (x: unknown): number => typeof x === 'string' && /^\d+(?:\.\d+)?$/.test(x) ? Number(x) : NaN;
const timestamp = (x: unknown): number => typeof x === 'number' ? x : typeof x === 'string' && /^\d+$/.test(x) ? Number(x) : NaN;

export function normalizePublicSpotTicker(provider: Provider, raw: unknown, expectedPair: string, receivedAtMs: number): MarketQuote | null {
  if (provider !== 'BYBIT_WS' && provider !== 'OKX_WS') return null;
  if (!/^[A-Z0-9]{2,15}USDT$/.test(expectedPair) || !Number.isSafeInteger(receivedAtMs) || receivedAtMs <= 0) return null;
  const frame = obj(raw);
  if (!frame) return null;
  let row: RecordLike | null;
  let price: number, bid: number, ask: number, observedAtMs: number;
  if (provider === 'BYBIT_WS') {
    row = obj(frame.data);
    if (!row || frame.type !== 'snapshot' || frame.topic !== 'tickers.' + expectedPair || row.symbol !== expectedPair) return null;
    price = decimal(row.lastPrice); bid = decimal(row.bid1Price); ask = decimal(row.ask1Price); observedAtMs = timestamp(frame.ts);
  } else {
    const instrument = expectedPair.slice(0, -4) + '-USDT';
    const arg = obj(frame.arg);
    if (!arg || arg.channel !== 'tickers' || arg.instId !== instrument || !Array.isArray(frame.data) || frame.data.length !== 1) return null;
    row = obj(frame.data[0]);
    if (!row || row.instType !== 'SPOT' || row.instId !== instrument) return null;
    price = decimal(row.last); bid = decimal(row.bidPx); ask = decimal(row.askPx); observedAtMs = timestamp(row.ts);
  }
  if (![price,bid,ask].every(n => Number.isFinite(n) && n > 0) || bid > ask) return null;
  if (!Number.isSafeInteger(observedAtMs) || observedAtMs <= 0 || observedAtMs > receivedAtMs || receivedAtMs - observedAtMs > 5_000) return null;
  return { provider, symbol: expectedPair, priceUsd: price, observedAtMs, receivedAtMs, exchangeMarket: 'SPOT', marketPair: expectedPair, synthetic: false };
}
