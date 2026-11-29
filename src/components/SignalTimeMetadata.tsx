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
 if(asset==='AVAX')return <svg className={common} viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="16" fill="#e84142"/><path d="M14 7c.5-.9 1.4-.9 1.9 0l4 7c.5.9.5 1.9 0 2.8l-4.6 8H6.8c-.8 0-1.2-.7-.8-1.4zM22 18c.4-.7 1.2-.7 1.6 0l3.6 6.2c.3.6 0 .8-.7.8h-7c-.6 0-.9-.5-.6-1z" fill="white"/></svg>;
 if(asset==='ADA')return <svg className={common} viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="16" fill="#0033ad"/>{Array.from({length:6},(_,i)=>{const angle=i*Math.PI/3;return <g key={i} fill="white"><circle cx={16+5*Math.cos(angle)} cy={16+5*Math.sin(angle)} r="1.9"/><circle cx={16+10*Math.cos(angle)} cy={16+10*Math.sin(angle)} r="1.15"/><circle cx={16+13*Math.cos(angle)} cy={16+13*Math.sin(angle)} r=".65"/></g>;})}</svg>;
 if(asset==='DOGE')return <svg className={common} viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="16" fill="#c2a633"/><path d="M11 7h5c6 0 9 4 9 9s-3 9-9 9h-5v-8H7v-2h4zm4 4v4h4v2h-4v4h1c4 0 5-2 5-5s-1-5-5-5z" fill="white"/></svg>;
 if(asset==='NEAR')return <svg className={common} viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="16" fill="#111827"/><path d="M8 24V8l3-1 11 13V9l-3 3-2-2 6-5 2 2v17l-3 1L11 12v11l3-3 2 2-6 5z" fill="white"/></svg>;
 return <span aria-hidden="true" title={asset+' ticker monogram'} className={common+' inline-flex items-center justify-center bg-slate-700 text-[9px] font-bold text-white'}>{asset.slice(0,4)||'?'}</span>;
}
export function SignalTimeMetadata({timeframe,timestamp,kind='Generated'}:{timeframe?:string;timestamp?:string;kind?:'Generated'|'Evaluated'|'Opened'}){
 const [now,setNow]=useState(()=>Date.now());
 useEffect(()=>{const timer=window.setInterval(()=>setNow(Date.now()),15000);return()=>window.clearInterval(timer);},[]);
 const ms=signalTimestampMs(timestamp);
 return <span className="mt-1 flex flex-wrap gap-2 text-[11px] text-slate-400"><span className="rounded border border-slate-700 px-1.5 py-0.5 font-mono">{knownSignalTimeframe(timeframe)?.toUpperCase()??'TF unknown'}</span><span title={ms===null?undefined:new Date(ms).toISOString()}>{kind} · {signalAgeLabel(timestamp,now)}</span></span>;
}
