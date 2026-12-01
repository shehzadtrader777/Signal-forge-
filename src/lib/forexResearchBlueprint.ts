/** Phase 2 research catalog only: no broker, orders, publication or network access. */
export const FOREX_POLICY = Object.freeze({release:'NOT_RELEASED',signalsOnly:true,brokerConnectionAllowed:false,ordersAllowed:false,fundsAllowed:false,publicationEnabled:false} as const);
export const FOREX_PAIRS=['EUR/USD','GBP/USD','USD/JPY','USD/CHF','USD/CAD','AUD/USD','NZD/USD','EUR/GBP','EUR/JPY','GBP/JPY','AUD/JPY'] as const;
export type ForexPair=typeof FOREX_PAIRS[number];
export const FOREX_TIMEFRAMES=['15m','1h','4h','1d'] as const;
export const FOREX_PROVIDERS=[
 {id:'MASSIVE',role:'PRIMARY_CANDIDATE',data:'Bid/ask observations, bars and history',docs:'https://massive.com/docs/rest/forex/overview'},
 {id:'TWELVE_DATA',role:'SECONDARY_CANDIDATE',data:'FX data and candles; verify quote semantics and upstream overlap',docs:'https://twelvedata.com/docs'},
 {id:'TRADING_ECONOMICS',role:'CALENDAR',data:'Scheduled releases, consensus and actuals',docs:'https://docs.tradingeconomics.com/economic_calendar/schema/'},
 {id:'FRED_ALFRED',role:'MACRO',data:'Rates, yields and point-in-time vintages',docs:'https://fred.stlouisfed.org/docs/api/fred/'},
 {id:'CENTRAL_BANKS',role:'OFFICIAL',data:'Fed, ECB, BoE, BoJ, SNB, BoC, RBA and RBNZ releases',docs:'https://www.federalreserve.gov/monetarypolicy.htm'},
 {id:'CFTC_COT',role:'DELAYED_POSITIONING',data:'Weekly futures positioning, not spot volume',docs:'https://www.cftc.gov/MarketReports/CommitmentsofTraders/index.htm'},
] as const;
export const FOREX_STRATEGIES=[
 {id:'TREND_PULLBACK',research:'Multi-timeframe trend, EMA structure and ATR invalidation'},
 {id:'MARKET_STRUCTURE',research:'Swing structure, sweep proxies and confirmed retests'},
 {id:'SESSION_BREAKOUT',research:'Asian range and London/New York breakout with spread gate'},
 {id:'RANGE_REVERSION',research:'Range boundaries, RSI and volatility bands'},
 {id:'MACRO_DIVERGENCE',research:'Yield differentials, rate expectations and released surprises'},
 {id:'RELATIVE_STRENGTH',research:'Cross-pair currency strength and correlation'},
] as const;
export const FOREX_AGENTS=['DATA_INTEGRITY','SESSION_AND_CALENDAR','MARKET_REGIME','TECHNICAL_STRUCTURE','MACRO_AND_SENTIMENT','CURRENCY_CORRELATION','BACKTEST_AND_CALIBRATION','SKEPTIC_AND_RISK','SIGNAL_EXPLANATION'] as const;
export interface ForexObservation{pair:ForexPair;provider:'MASSIVE'|'TWELVE_DATA';observedAtMs:number;bid:number;ask:number;synthetic:boolean}
export function forexPipSize(pair:ForexPair){if(!FOREX_PAIRS.includes(pair))throw new Error('UNSUPPORTED_FOREX_PAIR');return pair.endsWith('/JPY')?0.01:0.0001;}
/** Prototype thresholds only, not calibrated or publication permission. */
export function assessForexResearchQuotes(pair:ForexPair,quotes:readonly ForexObservation[],nowMs:number){
 const deny=(reason:string)=>({researchEligible:false,reason,publicationAllowed:false as const,executionAllowed:false as const});
 if(!FOREX_PAIRS.includes(pair)||!Number.isSafeInteger(nowMs)||nowMs<=0)return deny('INVALID_SCOPE');
 const pip=forexPipSize(pair);
 const latest=(provider:ForexObservation['provider'])=>quotes.filter(q=>q.provider===provider&&q.pair===pair&&q.synthetic===false&&Number.isSafeInteger(q.observedAtMs)&&q.observedAtMs>0&&q.observedAtMs<=nowMs&&nowMs-q.observedAtMs<=15000&&Number.isFinite(q.bid)&&Number.isFinite(q.ask)&&q.bid>0&&q.ask>=q.bid).sort((a,b)=>b.observedAtMs-a.observedAtMs)[0];
 const a=latest('MASSIVE'),b=latest('TWELVE_DATA');
 if(!a||!b)return deny('TWO_FRESH_QUOTES_REQUIRED');
 if(Math.abs(a.observedAtMs-b.observedAtMs)>5000)return deny('OBSERVATION_TIME_MISMATCH');
 if((a.ask-a.bid)/pip>5||(b.ask-b.bid)/pip>5)return deny('WIDE_SPREAD');
 if(Math.abs((a.bid+a.ask)/2-(b.bid+b.ask)/2)/pip>3)return deny('SOURCE_DIVERGENCE');
 return {researchEligible:true,reason:'OBSERVATIONAL_PARITY_ONLY',publicationAllowed:false as const,executionAllowed:false as const};
}
