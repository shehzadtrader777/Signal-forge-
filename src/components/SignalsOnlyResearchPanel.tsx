import {useEffect,useRef,useState} from 'react';
import {TRACKED_COINS,TIMEFRAME_SECONDS,formatCryptoPrice,type Timeframe} from '../lib/marketData';
import {readResearchCandles} from '../lib/researchCandleReader';
import {inspectClosedResearchSetup,rankClosedResearchSetups,type ClosedResearchSetup} from '../lib/closedResearchSetups';
import {SignalCandleChart} from './SignalCandleChart';

const universe=TRACKED_COINS.slice(0,6);
/** Read-only, on-demand initial workspace. Not connected to the order pipeline. */
export function SignalsOnlyResearchPanel(){
 const [timeframe,setTimeframe]=useState<Timeframe>('1h');
 const [result,setResult]=useState<{timeframe:Timeframe;setups:ClosedResearchSetup[];available:number;checked:number}|null>(null);
 const [busy,setBusy]=useState(false);
 const [now,setNow]=useState(()=>Date.now());
 const [expanded,setExpanded]=useState<string|null>(null);
 const mounted=useRef(true),scanning=useRef(false);
 useEffect(()=>{mounted.current=true;const timer=window.setInterval(()=>setNow(Date.now()),15000);return()=>{mounted.current=false;window.clearInterval(timer);};},[]);
 async function scan(){
  if(scanning.current)return;
  scanning.current=true;setBusy(true);setExpanded(null);setResult(null);
  const tf=timeframe;
  let available=0;const setups:ClosedResearchSetup[]=[];
  try{
   for(let i=0;i<universe.length;i+=3){
    const results=await Promise.all(universe.slice(i,i+3).map(async coin=>{
     const snapshot=await readResearchCandles(coin.symbol,tf);
     if(snapshot.source!=='binance')return {available:false,setup:null};
     try{return {available:true,setup:inspectClosedResearchSetup(coin,tf,snapshot,Date.now())};}catch{return {available:false,setup:null};}
    }));
    if(!mounted.current)return;
    for(const r of results){if(r.available)available++;if(r.setup)setups.push(r.setup);}
   }
   if(mounted.current){setNow(Date.now());setResult({timeframe:tf,setups:rankClosedResearchSetups(setups),available,checked:universe.length});}
  }finally{scanning.current=false;if(mounted.current)setBusy(false);}
 }
 const currentClose=Math.floor(now/1000/TIMEFRAME_SECONDS[timeframe])*TIMEFRAME_SECONDS[timeframe]*1000;
 const visible=result?.timeframe===timeframe?result.setups.filter(s=>s.observedAtMs===currentClose):[];
 return <section aria-label="Signals-only market research" data-testid="signals-only-research" className="space-y-4">
  <div className="flex flex-wrap items-center justify-between gap-3">
   <div><h2 className="font-display text-xl font-semibold">Crypto Research Signals</h2><p className="text-xs text-[var(--sf-muted)]">Binance Spot · latest completed candle · signals only · no broker or orders</p></div>
   <div className="flex flex-wrap items-center gap-2">
    <label className="text-xs">Timeframe <select disabled={busy} value={timeframe} onChange={e=>{setTimeframe(e.target.value as Timeframe);setResult(null);setExpanded(null);}} className="forge-chrome-control ml-1 px-2">{(['15m','1h','4h','1d'] as const).map(tf=><option key={tf} value={tf}>{tf}</option>)}</select></label>
    <button type="button" disabled={busy} onClick={()=>void scan()} className="forge-primary-action px-4 text-sm font-medium">{busy?'Checking candles…':'Scan research signals'}</button>
   </div>
  </div>
  <p className="text-xs text-[var(--sf-muted)]">Model score is not a probability of profit. Entry-zone status is confirmed at the last completed candle, not a live quote. News and other market feeds are not connected to this scanner.</p>
  {!result&&!busy&&<p role="status" className="forge-surface rounded-lg border p-4 text-sm">Scan six initial research assets on demand. No background provider polling.</p>}
  {result&&<p role="status" className="text-xs text-[var(--sf-muted)]">{result.available}/{result.checked} provider snapshots received · {visible.length} qualifying setups. {visible.length===0?'No current qualifying setup; no synthetic signal substituted.':''}</p>}
  <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
   {visible.map(({signal:s,entryZone,observedClose,observedAtMs,candles})=><article key={s.id} className="forge-surface rounded-lg border p-4 space-y-3" data-testid="research-signal-card">
    <div className="flex items-center justify-between gap-2"><div><h3 className="font-semibold">{s.symbol}</h3><p className="text-xs text-[var(--sf-muted)]">{s.analysisTimeframe} · {new Date(observedAtMs).toLocaleString()}</p></div><span className={s.direction==='BUY'?'text-emerald-500':'text-rose-500'}>{s.direction} setup</span></div>
    <div className="text-xs text-[var(--sf-muted)]">Model score {s.confidence}/99 · last close {formatCryptoPrice(observedClose)}</div>
    <dl className="grid grid-cols-2 gap-2 text-xs tabular-nums">
     {([['Entry',s.entryPrice],['Stop loss',s.stopLoss],['Zone low',entryZone.low],['Zone high',entryZone.high],['TP1',s.takeProfits[0]],['TP2',s.takeProfits[1]],['TP3',s.takeProfits[2]],['Trailing SL',s.trailingStop]] as const).map(([label,value])=><div key={label} className="rounded border border-[var(--sf-line)] p-2"><dt className="text-[var(--sf-muted)]">{label}</dt><dd className="font-semibold">{typeof value==='number'&&Number.isFinite(value)?formatCryptoPrice(value):'—'}</dd></div>)}
    </dl>
    <button type="button" className="forge-chrome-control px-3 text-xs" aria-expanded={expanded===s.id} onClick={()=>setExpanded(v=>v===s.id?null:s.id)}>{expanded===s.id?'Close chart':'Inspect chart'}</button>
    {expanded===s.id&&<div className="h-64"><SignalCandleChart candles={candles} entryPrice={s.entryPrice} stopLoss={s.stopLoss} trailingStopLoss={s.trailingStop} entryZone={entryZone} direction={s.direction} takeProfits={s.takeProfits} dataQuality="PROVIDER_SNAPSHOT"/></div>}
   </article>)}
  </div>
 </section>;
}
