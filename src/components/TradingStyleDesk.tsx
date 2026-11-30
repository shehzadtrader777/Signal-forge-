import {useCallback,useEffect,useRef,useState} from 'react';
import {Activity,Clock,Lock,RefreshCw} from 'lucide-react';
import {apiFetch} from '../lib/apiClient';
import {auth} from '../lib/firebase';
import {WATCH_INTERVAL_MS,nextWatchClose,type ScalpInterval,type ScalpPattern} from '../lib/scalpResearch';
type Mode='SCALPING'|'INTRADAY'|'SWING';
const MODES=[{id:'SCALPING',title:'Scalping',intervals:['1m','3m','5m']},{id:'INTRADAY',title:'Intraday',intervals:['15m','1h']},{id:'SWING',title:'Swing',intervals:['4h','1d']}] as const;
type Report={ok:true;symbol:string;interval:ScalpInterval;status:'DATA_UNAVAILABLE'|'DISAGREEMENT'|'NO_SETUP'|'WATCH_ONLY'|'CLOSED_PATTERN_RESEARCH';pattern:ScalpPattern;checkedAtMs:number;closedAtMs:number|null;publicationAllowed:false;executionAllowed:false};
const SYMBOLS=['BTCUSDT','ETHUSDT','SOLUSDT','BNBUSDT','XRPUSDT'] as const;
const labels:Record<Report['status'],string>={DATA_UNAVAILABLE:'Fresh dual-source data unavailable',DISAGREEMENT:'Sources disagree — stand aside',NO_SETUP:'No qualifying pattern',WATCH_ONLY:'Forming setup — watch only',CLOSED_PATTERN_RESEARCH:'Closed-bar pattern observed — unvalidated'};
const patterns:Record<ScalpPattern,string>={NEAR_UPPER:'Near upper range',NEAR_LOWER:'Near lower range',CLOSED_ABOVE:'Closed above range',CLOSED_BELOW:'Closed below range',NONE:'No directional hypothesis'};
function validReport(x:any,symbol:string,interval:ScalpInterval):x is Report{
 return x?.ok===true&&x.symbol===symbol&&x.interval===interval&&x.source==='CLOSED_PUBLIC_SPOT_CANDLES'&&Object.prototype.hasOwnProperty.call(labels,x.status)&&Object.prototype.hasOwnProperty.call(patterns,x.pattern)&&Number.isSafeInteger(x.checkedAtMs)&&x.checkedAtMs>0&&x.checkedAtMs<=Date.now()+5000&&(x.closedAtMs===null||Number.isSafeInteger(x.closedAtMs)&&x.closedAtMs>0&&x.closedAtMs<=x.checkedAtMs)&&x.publicationAllowed===false&&x.executionAllowed===false;
}
export function TradingStyleDesk(){
 const [mode,setMode]=useState<Mode>('SCALPING'),[symbol,setSymbol]=useState<string>('BTCUSDT'),[interval,setInterval]=useState<ScalpInterval>('1m');
 const [report,setReport]=useState<Report|null>(null),[busy,setBusy]=useState(false),[error,setError]=useState(''),[now,setNow]=useState(Date.now);
 const [watching,setWatching]=useState(false);
 const controller=useRef<AbortController|null>(null),owner=useRef<typeof auth.currentUser>(null);
 const nextDue=useRef(0);
 const reset=()=>{controller.current?.abort();controller.current=null;owner.current=null;nextDue.current=0;setWatching(false);setReport(null);setBusy(false);setError('');};
 const scan=useCallback(async ()=>{
  if(controller.current)return;
  const identity=auth.currentUser;
  if(!identity||owner.current!==identity){setWatching(false);setReport(null);setError('Authorized owner sign-in required.');return;}
  const request=new AbortController();controller.current=request;setBusy(true);setReport(null);setError('');
  const timeout=window.setTimeout(()=>request.abort(),12000);
  try{
   const response=await apiFetch('/api/research/scalp-watch?symbol='+encodeURIComponent(symbol)+'&interval='+encodeURIComponent(interval),{signal:request.signal});
   if(!response.ok)throw new Error('REQUEST_DENIED');
   const data:unknown=await response.json();
   if(!validReport(data,symbol,interval))throw new Error('INVALID_RESPONSE');
   if(controller.current===request&&!request.signal.aborted&&auth.currentUser===identity){setReport(data);setNow(Date.now());}
  }catch{
   if(controller.current===request&&auth.currentUser===identity){setWatching(false);setError('Research unavailable or owner access required. No substitute data used.');}
  }finally{window.clearTimeout(timeout);if(controller.current===request){controller.current=null;setBusy(false);}}
 },[symbol,interval]);
 const start=()=>{reset();const identity=auth.currentUser;if(!identity){setError('Authorized owner sign-in required.');return;}owner.current=identity;nextDue.current=nextWatchClose(interval,Date.now())+2000;setWatching(true);void scan();};
 const manual=()=>{if(controller.current)return;if(!auth.currentUser){setError('Authorized owner sign-in required.');return;}owner.current=auth.currentUser;void scan();};
 useEffect(()=>{
  const tick=()=>{
   const t=Date.now();setNow(t);
   if(owner.current&&auth.currentUser!==owner.current){reset();return;}
   if(!watching||!owner.current)return;
   if(document.visibilityState!=='visible'){nextDue.current=nextWatchClose(interval,t)+2000;return;}
   if(t>=nextDue.current){nextDue.current=nextWatchClose(interval,t)+2000;if(!controller.current)void scan();}
  };
  const timer=window.setInterval(tick,1000);
  return()=>window.clearInterval(timer);
 },[watching,interval,scan]);
 useEffect(()=>()=>{controller.current?.abort();controller.current=null;owner.current=null;},[]);
 const fresh=report&&owner.current===auth.currentUser&&now>=report.checkedAtMs-5000&&now-report.checkedAtMs<=Math.min(WATCH_INTERVAL_MS[interval],30000)&&(report.closedAtMs===null||Math.floor(now/WATCH_INTERVAL_MS[interval])*WATCH_INTERVAL_MS[interval]===report.closedAtMs);
 const seconds=Math.max(0,Math.ceil((nextWatchClose(interval,now)-now)/1000));
 const countdown=[Math.floor(seconds/3600),Math.floor(seconds%3600/60),seconds%60].map(n=>String(n).padStart(2,'0')).join(':');
 const selected=MODES.find(m=>m.id===mode)??MODES[0];
 return <section aria-label="Trading style research desk" data-testid="trading-style-desk" className="rounded-2xl border border-amber-500/25 bg-[#151719] p-4 sm:p-6 text-slate-100 space-y-5">
  <div><p className="text-xs font-semibold tracking-widest text-amber-300">SIGNAL FORGE · TRADING STYLE DESK</p><h2 className="mt-1 text-xl font-bold">Choose your trading horizon</h2><p className="mt-1 text-xs text-slate-400">Watch, validate, then qualify. A forming setup is not a published signal.</p></div>
  <div role="group" aria-label="Trading style" className="grid grid-cols-1 sm:grid-cols-3 gap-2">
   {MODES.map(item=><button key={item.id} type="button" aria-pressed={mode===item.id} onClick={()=>{reset();setMode(item.id);setInterval(item.intervals[0]);}} className={'text-left p-3 rounded-xl border '+(mode===item.id?'border-amber-400 bg-amber-500/10':'border-slate-700 bg-slate-900/40')}><span className="block font-bold">{item.title}</span><span className="text-xs text-slate-400">{item.intervals.join(' · ')}</span></button>)}
  </div>
  <div className="grid gap-3 lg:grid-cols-2">
   <div className="rounded-xl border border-slate-700 p-4 space-y-3"><p className="text-xs text-slate-300">Choose a market pair and interval</p><div className="flex flex-wrap gap-3 items-end">
    <label className="text-xs flex flex-col gap-1">Pair<select className="bg-slate-900 border border-slate-700 rounded-lg p-2" value={symbol} onChange={e=>{reset();setSymbol(e.target.value);}}>{SYMBOLS.map(s=><option key={s}>{s}</option>)}</select></label>
    <label className="text-xs flex flex-col gap-1">Watch interval<select className="bg-slate-900 border border-slate-700 rounded-lg p-2" value={interval} onChange={e=>{reset();setInterval(e.target.value as ScalpInterval);}}>{selected.intervals.map(tf=><option key={tf}>{tf}</option>)}</select></label>
    <button type="button" disabled={busy} onClick={manual} className="inline-flex items-center gap-2 rounded-lg border border-amber-500/40 px-3 py-2 text-xs font-semibold text-amber-200 disabled:opacity-50"><RefreshCw size={14} aria-hidden="true"/>{busy?'Checking…':'Check now'}</button>
   </div><p className="text-xs text-slate-400">Owner research preview · two public spot exchanges · closed candles only.</p></div>
   <div className="rounded-xl border border-amber-500/30 p-4 space-y-2"><p className="flex items-center gap-2 text-xs text-amber-200"><Clock size={15}/> Next candle close (UTC aligned)</p><p className="font-mono text-3xl tabular-nums" data-testid="watch-countdown">{countdown}</p><p className="text-xs text-slate-400">A scheduled re-check, not a promise that a signal will arrive.</p><button type="button" onClick={watching?reset:start} className="rounded-lg bg-amber-300 text-slate-950 font-semibold px-3 py-2 text-xs">{watching?'Stop watch':'Start timed watch'}</button><p className="text-xs text-slate-400">{watching?'Watch on · rechecks after each candle close while this page is visible.':'Watch off · no automatic requests.'}</p></div>
  </div>
  <div className="grid gap-3 lg:grid-cols-2">
   <div className="rounded-xl border border-slate-700 p-4 space-y-2" aria-live="polite"><h3 className="font-bold text-sm">Pre-signal watch</h3>
    {error?<p className="text-sm text-amber-200">{error}</p>:report&&!fresh?<p className="text-sm text-slate-400">Observation expired. Await or request a fresh check.</p>:report&&fresh?<><p className="flex gap-2 items-center text-sm font-bold"><Activity size={15}/>{labels[report.status]}</p><p className="text-xs text-slate-300">{symbol} · {interval} · {patterns[report.pattern]}</p>{report.closedAtMs!==null&&<p className="text-xs text-slate-400">Candle closed {new Date(report.closedAtMs).toISOString()}</p>}</>:<p className="text-sm text-slate-400">{busy?'Checking exchange observations…':'No observations yet. Select a pair and interval to check.'}</p>}
   </div>
   <div className="rounded-xl border border-slate-700 p-4 space-y-2"><h3 className="font-bold text-sm">Qualified signals</h3><p className="text-xs text-slate-400">No qualified signals are published by this research desk. Full strategy validation, authorization, spread and latency checks remain required. Existing coordinator remains separate.</p></div>
  </div>
  <p className="text-xs text-slate-400 flex items-center gap-2"><Lock size={14} aria-hidden="true"/> Research only. Thresholds are uncalibrated; spreads, fees and latency may invalidate a setup. LIVE stays locked.</p>
 </section>;
}
