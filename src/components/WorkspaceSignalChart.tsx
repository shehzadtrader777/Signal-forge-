import { useEffect, useState } from 'react';
import type { Candle } from '../lib/marketData';
import { readResearchCandles } from '../lib/researchCandleReader';
import { knownSignalTimeframe } from '../lib/signalTimeMetadata';
import { SignalCandleChart } from './SignalCandleChart';
import { SignalTimeMetadata } from './SignalTimeMetadata';
import type { TradingSignal } from '../lib/signals';

type ChartSignal = Pick<TradingSignal,'id'|'symbol'|'direction'|'entryPrice'|'stopLoss'|'trailingStop'|'takeProfits'|'generatedAt'|'analysisTimeframe'>;
type Props = { signal: ChartSignal; trailingStopLoss?: number; entryZone?: {low:number;high:number} };
/** Read-only provider chart. The existing fetch helper can return synthetic fallback as
 * 'cache'; this inspection path intentionally discards that entire fallback class. */
export function WorkspaceSignalChart({signal,trailingStopLoss,entryZone}:Props) {
 const timeframe=knownSignalTimeframe(signal.analysisTimeframe);
 const symbol=signal.symbol;
 const key=JSON.stringify([symbol,timeframe,signal.id]);
 const supported=!!timeframe && /^[A-Z0-9]+USDT$/.test(symbol);
 const [result,setResult]=useState<{key:string;candles:Candle[];state:'LOADING'|'PROVIDER'|'UNAVAILABLE'}|null>(null);
 useEffect(()=>{
   if(!timeframe || !supported) return;
   const abort=new AbortController();
   setResult({key,candles:[],state:'LOADING'});
   readResearchCandles(symbol,timeframe,160).then(data=>{
     if(abort.signal.aborted) return;
     setResult(data.source==='binance' && data.candles.length
       ? {key,candles:data.candles,state:'PROVIDER'}
       : {key,candles:[],state:'UNAVAILABLE'});
   }).catch(()=>{if(!abort.signal.aborted)setResult({key,candles:[],state:'UNAVAILABLE'});});
   return ()=>abort.abort();
 },[key,symbol,timeframe,supported]);
 const current=result?.key===key?result:null;
 return <section className="mt-4 rounded-lg border border-slate-700 p-3" aria-label="Signal chart inspection">
   <div className="flex flex-wrap justify-between gap-2 text-sm font-semibold">
     <span>{symbol} · {signal.direction} setup</span>
     <SignalTimeMetadata timestamp={signal.generatedAt} timeframe={signal.analysisTimeframe}/>
   </div>
   <p className="my-2 text-xs text-slate-400">Targets are planned exits, not executed sales. Provider candle snapshot; not streaming.</p>
   {trailingStopLoss == null && signal.trailingStop == null && <p className="text-xs text-slate-400">Trailing stop unavailable in this source.</p>}
   {!entryZone && <p className="text-xs text-slate-400">Exact backend entry-zone boundaries unavailable for this signal.</p>}
   {!supported ? <p role="status" className="py-8 text-center text-sm text-slate-400">No mapped provider or known timeframe for this asset.</p> :
    !current || current.state==='LOADING' ? <p role="status" className="py-8 text-center text-sm text-slate-400">Loading provider candles…</p> :
    current.state==='UNAVAILABLE' ? <p role="status" className="py-8 text-center text-sm text-slate-400">Verified provider candles unavailable. Synthetic fallback hidden.</p> :
    <div className="h-64"><SignalCandleChart candles={current.candles} entryPrice={signal.entryPrice} stopLoss={signal.stopLoss} trailingStopLoss={trailingStopLoss ?? signal.trailingStop} entryZone={entryZone} direction={signal.direction} takeProfits={signal.takeProfits} dataQuality="PROVIDER_SNAPSHOT"/></div>}
 </section>;
}
