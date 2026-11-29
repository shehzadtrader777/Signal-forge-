import {useEffect,useState} from 'react';
import {knownSignalTimeframe,signalAgeLabel,signalTimestampMs} from '../lib/signalTimeMetadata';
/** Local recognizable coin marks; unsupported tokens use a ticker monogram. */
export function CoinMark({symbol}:{symbol:string}){
 const asset=symbol.toUpperCase().replace(/(?:USDT|USDC)$/,'');
 const common='h-7 w-7 shrink-0 rounded-full';
 if(asset==='BTC')return <svg className={common} viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="16" fill="#f7931a"/><text x="16" y="24" fill="white" fontSize="24" fontWeight="bold" textAnchor="middle" transform="rotate(12 16 16)">₿</text></svg>;
 if(asset==='ETH')return <svg className={common} viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="16" fill="#627eea"/><path d="M16 4 8 16l8 5 8-5z" fill="#fff"/><path d="M16 4v17l8-5z" fill="#c1ccff"/><path d="m8 18 8 10 8-10-8 5z" fill="#fff"/></svg>;
 if(asset==='SOL')return <svg className={common} viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="16" fill="#111827"/><path d="m10 8-4 4h16l4-4zM6 14l4 4h16l-4-4zM10 20l-4 4h16l4-4z" fill="#43e6b5"/></svg>;
 if(asset==='BNB')return <svg className={common} viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="16" fill="#f3ba2f"/><path d="m16 5 7 7-3 3-4-4-4 4-3-3zm-7 8 3 3-3 3-3-3zm14 0 3 3-3 3-3-3zm-7 0 3 3-3 3-3-3zm-4 4 4 4 4-4 3 3-7 7-7-7z" fill="#171717"/></svg>;
 if(asset==='LINK')return <svg className={common} viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="16" fill="#2a5ada"/><path d="m16 5 9 5v12l-9 5-9-5V10zm0 5-5 3v6l5 3 5-3v-6z" fill="white" fillRule="evenodd"/></svg>;
 if(asset==='XRP')return <svg className={common} viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="16" fill="#23292f"/><path d="M7 8h4l5 5 5-5h4l-7 7a3 3 0 0 1-4 0zm0 16 7-7a3 3 0 0 1 4 0l7 7h-4l-5-5-5 5z" fill="white"/></svg>;
 return <span aria-hidden="true" title={asset+' ticker monogram'} className={common+' inline-flex items-center justify-center bg-slate-700 text-[9px] font-bold text-white'}>{asset.slice(0,4)||'?'}</span>;
}
export function SignalTimeMetadata({timeframe,timestamp,kind='Generated'}:{timeframe?:string;timestamp?:string;kind?:'Generated'|'Evaluated'|'Opened'}){
 const [now,setNow]=useState(()=>Date.now());
 useEffect(()=>{const timer=window.setInterval(()=>setNow(Date.now()),15000);return()=>window.clearInterval(timer);},[]);
 const ms=signalTimestampMs(timestamp);
 return <span className="mt-1 flex flex-wrap gap-2 text-[11px] text-slate-400"><span className="rounded border border-slate-700 px-1.5 py-0.5 font-mono">{knownSignalTimeframe(timeframe)?.toUpperCase()??'TF unknown'}</span><span title={ms===null?undefined:new Date(ms).toISOString()}>{kind} · {signalAgeLabel(timestamp,now)}</span></span>;
}
