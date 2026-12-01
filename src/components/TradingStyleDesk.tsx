import {useCallback,useEffect,useRef,useState} from 'react';
import {Activity,Clock,Lock,RefreshCw} from 'lucide-react';
import {apiFetch} from '../lib/apiClient';
import {auth} from '../lib/firebase';
import {CoinMark} from './SignalTimeMetadata';
import {signalAgeLabel} from '../lib/signalTimeMetadata';
import {DeskApprovalHistory} from './DeskApprovalHistory';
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
 const [mode,setMode]=useState<Mode>('SCALPING'),[symbols,setSymbols]=useState<string[]>(['BTCUSDT','ETHUSDT','SOLUSDT']),[interval,setInterval]=useState<ScalpInterval>('1m');
 const [reports,setReports]=useState<Report[]>([]),[busy,setBusy]=useState(false),[error,setError]=useState(''),[now,setNow]=useState(Date.now);
 const [watching,setWatching]=useState(false);
 const controller=useRef<AbortController|null>(null),owner=useRef<typeof auth.currentUser>(null);
 const nextDue=useRef(0),lastCheck=useRef(0);
 const reset=()=>{controller.current?.abort();controller.current=null;owner.current=null;nextDue.current=0;setWatching(false);setReports([]);setBusy(false);setError('');};
 const scan=useCallback(async ()=>{
  if(controller.current)return;
  if(Date.now()-lastCheck.current<15000){setError('Please allow at least 15 seconds between checks.');return;}
  const identity=auth.currentUser;
  if(!identity||owner.current!==identity){setWatching(false);setReports([]);setError('Authorized owner sign-in required.');return;}
  lastCheck.current=Date.now();const request=new AbortController();controller.current=request;setBusy(true);setReports([]);setError('');
  const timeout=window.setTimeout(()=>request.abort(),12000);
  try{
   const results=await Promise.allSettled(symbols.map(async symbol=>{
    const response=await apiFetch('/api/research/scalp-watch?symbol='+encodeURIComponent(symbol)+'&interval='+encodeURIComponent(interval),{signal:request.signal});
    if(!response.ok)throw new Error('REQUEST_DENIED');
    const data:unknown=await response.json();
    if(!validReport(data,symbol,interval))throw new Error('INVALID_RESPONSE');
    return data;
   }));
   if(controller.current===request&&auth.currentUser===identity){
    const valid=request.signal.aborted?[]:results.flatMap(r=>r.status==='fulfilled'?[r.value]:[]);
    setReports(valid);setNow(Date.now());
    if(valid.length!==symbols.length){setError('Some checks were unavailable or denied. No substitute data used.');if(valid.length===0)setWatching(false);}
   }
  }catch{
   if(controller.current===request&&auth.currentUser===identity){setWatching(false);setError('Research unavailable or owner access required. No substitute data used.');}
  }finally{window.clearTimeout(timeout);if(controller.current===request){controller.current=null;setBusy(false);}}
 },[symbols,interval]);
 const start=()=>{reset();const identity=auth.currentUser;if(!identity){setError('Authorized owner sign-in required.');return;}owner.current=identity;nextDue.current=nextWatchClose(interval,Date.now())+2000;setWatching(true);void scan();};
 const manual=()=>{if(controller.current)return;if(!auth.currentUser){setError('Authorized owner sign-in required.');return;}if(owner.current!==auth.currentUser){reset();owner.current=auth.currentUser;}void scan();};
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
 const fresh=(report:Report)=>owner.current===auth.currentUser&&now>=report.checkedAtMs-5000&&now-report.checkedAtMs<=Math.min(WATCH_INTERVAL_MS[interval],30000)&&(report.closedAtMs===null||Math.floor(now/WATCH_INTERVAL_MS[interval])*WATCH_INTERVAL_MS[interval]===report.closedAtMs);
 const due=watching&&nextDue.current>0?nextDue.current:nextWatchClose(interval,now);
 const seconds=Math.max(0,Math.ceil((due-now)/1000));
 const countdown=[Math.floor(seconds/3600),Math.floor(seconds%3600/60),seconds%60].map(n=>String(n).padStart(2,'0')).join(':');
 const selected=MODES.find(m=>m.id===mode)??MODES[0];
 return <section aria-label="Trading style research desk" data-testid="trading-style-desk" className="rounded-2xl border border-amber-500/25 bg-[#151719] p-4 sm:p-6 text-slate-100 space-y-5">
  <div><p className="text-xs font-semibold tracking-widest text-amber-300">SIGNAL FORGE · TRADING STYLE DESK</p><h2 className="mt-1 text-xl font-bold">Choose your trading horizon</h2><p className="mt-1 text-xs text-slate-400">Watch, validate, then qualify. A forming setup is not a published signal.</p></div>
  <div role="group" aria-label="Trading style" className="grid grid-cols-1 sm:grid-cols-3 gap-2">
   {MODES.map(item=><button key={item.id} type="button" aria-pressed={mode===item.id} onClick={()=>{reset();setMode(item.id);setInterval(item.intervals[0]);}} className={'text-left p-3 rounded-xl border '+(mode===item.id?'border-amber-400 bg-amber-500/10':'border-slate-700 bg-slate-900/40')}><span className="block font-bold">{item.title}</span><span className="text-xs text-slate-400">{item.intervals.join(' · ')}</span></button>)}
  </div>
  <div className="grid gap-3 lg:grid-cols-2">
   <div className="rounded-xl border border-slate-700 p-4 space-y-3"><p className="text-xs text-slate-300">Choose market pairs and interval</p><div className="flex flex-wrap gap-3 items-end">
    <fieldset className="w-full space-y-2"><legend className="text-xs text-slate-300">Watch pairs · select up to three</legend><div className="flex flex-wrap gap-2">{SYMBOLS.map(s=><button key={s} type="button" aria-pressed={symbols.includes(s)} disabled={symbols.includes(s)?symbols.length===1:symbols.length>=3} onClick={()=>{reset();setSymbols(prev=>prev.includes(s)?prev.filter(x=>x!==s):[...prev,s]);}} className={'inline-flex items-center gap-2 rounded-lg border px-2 py-1 text-xs disabled:opacity-50 '+(symbols.includes(s)?'border-amber-400 bg-amber-500/10':'border-slate-700')}><CoinMark symbol={s}/>{s.replace('USDT','/USDT')}</button>)}</div></fieldset>
    <label className="text-xs flex flex-col gap-1">Watch interval<select className="bg-slate-900 border border-slate-700 rounded-lg p-2" value={interval} onChange={e=>{reset();setInterval(e.target.value as ScalpInterval);}}>{selected.intervals.map(tf=><option key={tf}>{tf}</option>)}</select></label>
    <button type="button" disabled={busy} onClick={manual} className="inline-flex items-center gap-2 rounded-lg border border-amber-500/40 px-3 py-2 text-xs font-semibold text-amber-200 disabled:opacity-50"><RefreshCw size={14} aria-hidden="true"/>{busy?'Checking…':'Check now'}</button>
   </div><p className="text-xs text-slate-400">Owner research preview · two public spot exchanges · closed candles only.</p></div>
   <div className="rounded-xl border border-amber-500/30 p-4 space-y-2"><p className="flex items-center gap-2 text-xs text-amber-200"><Clock size={15}/> {watching?'Next evaluation countdown':'Next candle close (UTC aligned)'}</p><p className="font-mono text-3xl tabular-nums" data-testid="watch-countdown">{countdown}</p><p className="text-xs text-slate-400">{watching&&seconds<=10?'Preparing the next exchange check. ':'A scheduled re-check. '}No guaranteed signal arrival.</p><button type="button" onClick={watching?reset:start} className="rounded-lg bg-amber-300 text-slate-950 font-semibold px-3 py-2 text-xs">{watching?'Stop watch':'Start timed watch'}</button><p className="text-xs text-slate-400">{watching?'Watch on · rechecks after each candle close while this page is visible.':'Watch off · no automatic requests.'}</p></div>
  </div>
  <div className="grid gap-3 lg:grid-cols-2">
   <div className="rounded-xl border border-slate-700 p-4 space-y-2" aria-live="polite"><h3 className="font-bold text-sm">Pre-signal watch</h3>
    {error&&<p className="text-xs text-amber-200">{error}</p>}
    {symbols.map(symbol=>{const report=reports.find(r=>r.symbol===symbol);return <div key={symbol} className="rounded-lg border border-slate-800 p-3"><div className="flex items-center gap-2"><CoinMark symbol={symbol}/><span className="text-sm font-semibold">{symbol.replace('USDT','/USDT')}</span><span className="ml-auto text-xs text-slate-400">{interval}</span></div>{report&&fresh(report)?<><p className="mt-2 flex items-center gap-1 text-xs font-semibold"><Activity size={14}/>{labels[report.status]}</p><p className="text-xs text-slate-300">{patterns[report.pattern]}</p><p className="text-xs text-slate-400">Checked · {signalAgeLabel(new Date(report.checkedAtMs).toISOString(),now)}</p>{report.closedAtMs!==null&&<p className="text-xs text-slate-400">Closed {new Date(report.closedAtMs).toISOString()}</p>}</>:<p className="mt-2 text-xs text-slate-400">{busy?'Checking exchange observations…':report?'Observation expired.':'Awaiting fresh research observation.'}</p>}</div>;})}
   </div>
   <div className="rounded-xl border border-slate-700 p-4 space-y-2"><h3 className="font-bold text-sm">Qualified signals</h3><p className="text-xs text-slate-400">No qualified signals are published by this research desk. Full strategy validation, authorization, spread and latency checks remain required. Existing coordinator remains separate.</p></div>
  </div>
  <DeskApprovalHistory key={interval+symbols.join(',')} symbols={symbols} interval={interval}/>
  <p className="text-xs text-slate-400 flex items-center gap-2"><Lock size={14} aria-hidden="true"/> Research only. Thresholds are uncalibrated; spreads, fees and latency may invalidate a setup. LIVE stays locked.</p>
 </section>;
}
