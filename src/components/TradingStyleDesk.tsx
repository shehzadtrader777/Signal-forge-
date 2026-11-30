import {useEffect,useRef,useState} from 'react';
import {Activity,Clock,Lock,RefreshCw} from 'lucide-react';
import {apiFetch} from '../lib/apiClient';
import {auth} from '../lib/firebase';
import {SCALP_INTERVALS,type ScalpInterval,type ScalpPattern} from '../lib/scalpResearch';
import type {Timeframe} from '../lib/marketData';
type Mode='SCALPING'|'INTRADAY'|'SWING';
type Report={ok:true;symbol:string;interval:ScalpInterval;status:'DATA_UNAVAILABLE'|'DISAGREEMENT'|'NO_SETUP'|'WATCH_ONLY'|'CLOSED_PATTERN_RESEARCH';pattern:ScalpPattern;checkedAtMs:number;closedAtMs:number|null;publicationAllowed:false;executionAllowed:false};
const SYMBOLS=['BTCUSDT','ETHUSDT','SOLUSDT','BNBUSDT','XRPUSDT'] as const;
const labels:Record<Report['status'],string>={DATA_UNAVAILABLE:'Fresh dual-source data unavailable',DISAGREEMENT:'Sources disagree — stand aside',NO_SETUP:'No qualifying pattern',WATCH_ONLY:'Forming setup — watch only',CLOSED_PATTERN_RESEARCH:'Closed-bar pattern observed — unvalidated'};
const patterns:Record<ScalpPattern,string>={NEAR_UPPER:'Near upper range',NEAR_LOWER:'Near lower range',CLOSED_ABOVE:'Closed above range',CLOSED_BELOW:'Closed below range',NONE:'No directional hypothesis'};
const widths:Record<ScalpInterval,number>={'1m':60000,'3m':180000,'5m':300000};
function validReport(x:any,symbol:string,interval:ScalpInterval):x is Report{
 return x?.ok===true&&x.symbol===symbol&&x.interval===interval&&x.source==='CLOSED_PUBLIC_SPOT_CANDLES'&&Object.prototype.hasOwnProperty.call(labels,x.status)&&Object.prototype.hasOwnProperty.call(patterns,x.pattern)&&Number.isSafeInteger(x.checkedAtMs)&&x.checkedAtMs>0&&x.checkedAtMs<=Date.now()+5000&&(x.closedAtMs===null||Number.isSafeInteger(x.closedAtMs)&&x.closedAtMs>0&&x.closedAtMs<=x.checkedAtMs)&&x.publicationAllowed===false&&x.executionAllowed===false;
}
export function TradingStyleDesk({scanTimeframe,onSelectTimeframe}:{scanTimeframe:Timeframe;onSelectTimeframe:(tf:Timeframe)=>void}){
 const [mode,setMode]=useState<Mode>('SCALPING'),[symbol,setSymbol]=useState<string>('BTCUSDT'),[interval,setInterval]=useState<ScalpInterval>('1m');
 const [report,setReport]=useState<Report|null>(null),[busy,setBusy]=useState(false),[error,setError]=useState(''),[now,setNow]=useState(Date.now);
 const controller=useRef<AbortController|null>(null);
 const reportOwner=useRef<typeof auth.currentUser>(null);
 const clear=()=>{controller.current?.abort();controller.current=null;reportOwner.current=null;setReport(null);setBusy(false);setError('');};
 useEffect(()=>{const timer=window.setInterval(()=>{setNow(Date.now());if(reportOwner.current&&auth.currentUser!==reportOwner.current)clear();},1000);return()=>{window.clearInterval(timer);controller.current?.abort();controller.current=null;};},[]);
 async function scan(){
  clear();
  const identity=auth.currentUser;
  if(!identity){setError('Owner sign-in required.');return;}
  const request=new AbortController();controller.current=request;setBusy(true);
  try{
   const response=await apiFetch('/api/research/scalp-watch?symbol='+encodeURIComponent(symbol)+'&interval='+encodeURIComponent(interval),{signal:request.signal});
   if(!response.ok)throw new Error('REQUEST_DENIED');
   const data:unknown=await response.json();
   if(!validReport(data,symbol,interval))throw new Error('INVALID_RESPONSE');
   if(controller.current===request&&!request.signal.aborted&&auth.currentUser===identity){reportOwner.current=identity;setReport(data);setNow(Date.now());}
  }catch{
   if(controller.current===request&&!request.signal.aborted&&auth.currentUser===identity)setError('Research unavailable or owner access required. No substitute data used.');
  }finally{if(controller.current===request){controller.current=null;setBusy(false);}}
 }
 const fresh=report&&reportOwner.current===auth.currentUser&&now-report.checkedAtMs<=30000&&now>=report.checkedAtMs-5000&&(report.closedAtMs===null||Math.floor(now/widths[interval])*widths[interval]===report.closedAtMs);
 return <section aria-label="Trading style research desk" data-testid="trading-style-desk" className="rounded-2xl border border-amber-500/25 bg-[#151719] p-4 sm:p-6 text-slate-100 space-y-4">
  <div><p className="text-xs font-semibold tracking-widest text-amber-300">SIGNAL FORGE · TRADING STYLE DESK</p><h2 className="mt-1 text-xl font-bold">Choose your trading horizon</h2><p className="mt-1 text-xs text-slate-400">Watch, validate, then qualify. A forming setup is not a published signal.</p></div>
  <div role="group" aria-label="Trading style" className="grid grid-cols-1 sm:grid-cols-3 gap-2">
   {([{id:'SCALPING',title:'Scalping',tf:'1m · 3m · 5m'},{id:'INTRADAY',title:'Intraday',tf:'15m · 1h'},{id:'SWING',title:'Swing',tf:'4h · 1d'}] as const).map(item=><button key={item.id} type="button" aria-pressed={mode===item.id} onClick={()=>{clear();setMode(item.id);}} className={'text-left p-3 rounded-xl border '+(mode===item.id?'border-amber-400 bg-amber-500/10':'border-slate-700 bg-slate-900/40')}><span className="block font-bold">{item.title}</span><span className="text-xs text-slate-400">{item.tf}</span></button>)}
  </div>
  {mode==='SCALPING'?<>
   <p className="text-xs text-slate-300">Owner research preview · two public spot exchanges · closed candles only. No automatic alerts or order routing.</p>
   <div className="flex flex-wrap gap-3 items-end">
    <label className="text-xs flex flex-col gap-1">Pair<select className="bg-slate-900 border border-slate-700 rounded-lg p-2" value={symbol} onChange={e=>{clear();setSymbol(e.target.value);}}>{SYMBOLS.map(s=><option key={s}>{s}</option>)}</select></label>
    <label className="text-xs flex flex-col gap-1">Watch interval<select className="bg-slate-900 border border-slate-700 rounded-lg p-2" value={interval} onChange={e=>{clear();setInterval(e.target.value as ScalpInterval);}}>{SCALP_INTERVALS.map(tf=><option key={tf}>{tf}</option>)}</select></label>
    <button type="button" disabled={busy} onClick={()=>void scan()} className="inline-flex items-center gap-2 rounded-lg border border-amber-500/40 px-3 py-2 text-xs font-semibold text-amber-200 disabled:opacity-50"><RefreshCw size={14} aria-hidden="true"/>{busy?'Checking…':'Check watch setup'}</button>
   </div>
   <div className="rounded-xl border border-slate-700 p-4" aria-live="polite">
    {error?<p className="text-sm text-amber-200">{error}</p>:report&&!fresh?<p className="text-sm text-slate-400">Observation expired. Refresh to check the latest closed candles.</p>:report&&fresh?<><p className="flex gap-2 items-center text-sm font-bold"><Activity size={15}/>{labels[report.status]}</p><p className="mt-2 text-xs text-slate-300">{symbol} · {interval} · {patterns[report.pattern]}</p>{report.closedAtMs!==null&&<p className="mt-1 text-xs text-slate-400">Candle closed {new Date(report.closedAtMs).toISOString()}</p>}</>:<p className="text-sm text-slate-400">{busy?'Checking exchange observations…':'No observations yet. Select a pair and interval to check.'}</p>}
   </div>
  </>:<div className="rounded-xl border border-slate-700 p-4 space-y-2">
   <p className="text-sm font-semibold flex gap-2 items-center"><Clock size={15}/>{mode==='INTRADAY'?'Intraday coordinator':'Swing coordinator'}</p>
   <div role="group" aria-label="Existing coordinator timeframe" className="flex gap-2">{(mode==='INTRADAY'?['15m','1h'] as const:['4h','1d'] as const).map(tf=><button type="button" key={tf} aria-pressed={scanTimeframe===tf} onClick={()=>onSelectTimeframe(tf)} className={'rounded-lg border px-3 py-2 text-xs '+(scanTimeframe===tf?'border-amber-400 text-amber-200':'border-slate-700')}>{tf}</button>)}</div>
   <p className="text-xs text-slate-400">Changes the existing coordinator scan timeframe. Review its setups and existing validation gates below; no new signal is created by this selection.</p>
  </div>}
  <p className="text-xs text-slate-400 flex items-center gap-2"><Lock size={14} aria-hidden="true"/> Research only. Short-timeframe thresholds are uncalibrated; spreads, fees and latency may invalidate a setup. LIVE stays locked.</p>
 </section>;
}
