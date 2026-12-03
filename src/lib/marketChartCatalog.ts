import { FOREX_PAIRS } from './forexResearchBlueprint';
export const NON_CRYPTO_CHARTS = [
 ...FOREX_PAIRS.map(pair=>({id:'FX:'+pair,label:pair,market:'Forex' as const})),
 ...['AAPL','MSFT','NVDA','AMZN','GOOGL'].map(symbol=>({id:'STOCK:'+symbol,label:symbol,market:'Stocks' as const}))
];
export function findNonCryptoChart(id:string|null){return NON_CRYPTO_CHARTS.find(a=>a.id===id)??null;}
