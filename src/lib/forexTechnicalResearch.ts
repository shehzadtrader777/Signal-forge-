import { validateForexIntradayWindow, type ForexCandle } from './forexResearchContracts';
import { type ForexPair } from './forexResearchBlueprint';
type Strategy='TREND_PULLBACK'|'MARKET_STRUCTURE'|'RANGE_REVERSION';
type Bias='BULLISH'|'BEARISH'|'NEUTRAL';
const ema=(values:readonly number[],period:number)=>{
 let value=values.slice(0,period).reduce((a,b)=>a+b,0)/period;
 for(const close of values.slice(period))value+=(close-value)*2/(period+1);
 return value;
};
const metrics=(bars:readonly ForexCandle[])=>{
 const closes=bars.map(b=>b.close),last=bars[bars.length-1];
 const previous=bars.slice(-21,-1);
 const ranges=bars.slice(-14).map((b,i)=>{
  const prior=bars[bars.length-15+i].close;
  return Math.max(b.high-b.low,Math.abs(b.high-prior),Math.abs(b.low-prior));
 });
 const changes=closes.slice(-15).slice(1).map((v,i)=>v-closes[closes.length-15+i]);
 const gains=changes.reduce((a,v)=>a+Math.max(v,0),0);
 const losses=changes.reduce((a,v)=>a+Math.max(-v,0),0);
 return {last,fast:ema(closes,20),slow:ema(closes,50),atr:ranges.reduce((a,b)=>a+b,0)/14,
  rsi:gains+losses===0?50:100*gains/(gains+losses),
  upper:Math.max(...previous.map(b=>b.high)),lower:Math.min(...previous.map(b=>b.low))};
};
const result=(strategy:Strategy,bias:Bias,reason:string)=>({strategy,bias,reason,
  status:'OFFLINE_UNCALIBRATED_RESEARCH' as const,publicationAllowed:false as const,executionAllowed:false as const});
/** Deterministic technical hypotheses only. No trading, target selection,
 * probability claims, network access, session authorization or publication.
 * Thresholds are research defaults and require out-of-sample calibration. */
export function evaluateForexTechnicalResearch(strategy:Strategy,pair:ForexPair,bars:readonly ForexCandle[],higher:readonly ForexCandle[],asOfMs:number){
 if(!['TREND_PULLBACK','MARKET_STRUCTURE','RANGE_REVERSION'].includes(strategy))return result(strategy,'NEUTRAL','UNSUPPORTED_STRATEGY');
 if(bars.length<60||!validateForexIntradayWindow(bars,pair,'15m',asOfMs).ok||bars[0].basis!=='MID')return result(strategy,'NEUTRAL','LOWER_WINDOW_UNAVAILABLE');
 const m=metrics(bars);
 if(![m.fast,m.slow,m.atr,m.rsi,m.upper,m.lower].every(Number.isFinite)||m.atr<=0)return result(strategy,'NEUTRAL','INVALID_METRICS');
 const trend=(m.fast-m.slow)/m.atr;
 if(strategy==='TREND_PULLBACK'){
  if(higher.length<60||!validateForexIntradayWindow(higher,pair,'1h',asOfMs).ok||higher[0].basis!=='MID'||higher[0].provider!==bars[0].provider)return result(strategy,'NEUTRAL','HIGHER_WINDOW_UNAVAILABLE');
  const h=metrics(higher);
  if(![h.fast,h.slow,h.atr].every(Number.isFinite)||h.atr<=0)return result(strategy,'NEUTRAL','INVALID_HIGHER_METRICS');
  if(trend>0.5&&h.fast>h.slow&&m.last.low<=m.fast&&m.last.close>m.fast&&m.last.close>m.last.open)return result(strategy,'BULLISH','TREND_PULLBACK_HYPOTHESIS');
  if(trend< -0.5&&h.fast<h.slow&&m.last.high>=m.fast&&m.last.close<m.fast&&m.last.close<m.last.open)return result(strategy,'BEARISH','TREND_PULLBACK_HYPOTHESIS');
 }
 if(strategy==='MARKET_STRUCTURE'){
  if(m.last.close>m.upper&&m.last.close>m.last.open)return result(strategy,'BULLISH','CLOSED_RANGE_BREAK_HYPOTHESIS');
  if(m.last.close<m.lower&&m.last.close<m.last.open)return result(strategy,'BEARISH','CLOSED_RANGE_BREAK_HYPOTHESIS');
 }
 if(strategy==='RANGE_REVERSION'&&Math.abs(trend)<0.5&&m.upper-m.lower>=2*m.atr){
  if(m.rsi<=35&&m.last.low<=m.lower&&m.last.close>m.lower&&m.last.close>m.last.open)return result(strategy,'BULLISH','RANGE_REENTRY_HYPOTHESIS');
  if(m.rsi>=65&&m.last.high>=m.upper&&m.last.close<m.upper&&m.last.close<m.last.open)return result(strategy,'BEARISH','RANGE_REENTRY_HYPOTHESIS');
 }
 return result(strategy,'NEUTRAL','NO_QUALIFYING_PATTERN');
}
