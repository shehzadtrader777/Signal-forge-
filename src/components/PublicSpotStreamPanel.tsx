import {useEffect,useState} from 'react';
import {apiFetch} from '../lib/apiClient';
import {parseResearchStreamView,type ResearchStreamView} from '../lib/publicSpotStreamView';
export function PublicSpotStreamPanel({signedIn}:{signedIn:boolean}){
 const [watch,setWatch]=useState(false);
 const [view,setView]=useState<ResearchStreamView|null>(null);
 const [message,setMessage]=useState('');
 const [now,setNow]=useState(Date.now());
 useEffect(()=>{
  setView(null);
  if(!watch||!signedIn)return;
  setMessage('');
  let active=true;let timer:ReturnType<typeof setTimeout>|undefined;let controller:AbortController|undefined;
  const poll=async()=>{
   controller=new AbortController();
   const timeout=setTimeout(()=>controller?.abort(),8000);
   try{
    const response=await apiFetch('/api/market/public-spot/stream-status',{signal:controller.signal,cache:'no-store'});
    const raw=await response.json();
    if(!active)return;
    const current=Date.now();setNow(current);
    const parsed=response.ok?parseResearchStreamView(raw,current):null;
    setView(parsed);
    if(!parsed){setMessage(response.status===401||response.status===403?'Verified owner authorization required.':'Research stream status unavailable.');setWatch(false);return;}
    setMessage(parsed.enabled?'':'Research streams disabled in server configuration.');
    if(!parsed.enabled){setWatch(false);return;}
   }catch{if(active){setView(null);setMessage('Stream status unavailable. No price verified.');}}
   finally{clearTimeout(timeout);if(active)timer=setTimeout(()=>void poll(),3000);}
  };
  void poll();
  const clock=setInterval(()=>setNow(Date.now()),1000);
  return()=>{active=false;controller?.abort();clearTimeout(timer);clearInterval(clock);};
 },[watch,signedIn]);
 return <section aria-label="Continuous research stream status" className="mx-5 mt-5 rounded-xl border border-slate-800 bg-[#0d1323] p-4 space-y-3">
  <div className="flex flex-wrap justify-between gap-2"><h3 className="text-sm font-semibold text-white">Continuous spot research feeds</h3>
   <button type="button" disabled={!signedIn} data-testid="research-stream-watch-btn" onClick={()=>{setView(null);setWatch(!watch);}} className="rounded border border-slate-600 px-3 py-2 text-xs text-white disabled:opacity-50">{watch?'Stop status refresh':'Watch stream status'}</button>
  </div>
  <p className="text-xs text-slate-400">Owner diagnostics only. Refreshes read-only server observations; does not start streams, verify private accounts or authorize orders.</p>
  {!signedIn&&<p className="text-xs text-amber-300">Verified owner sign-in required.</p>}
  {watch&&!view&&!message&&<p className="text-xs text-slate-400">Checking status…</p>}
  {message&&<p role="status" className="text-xs text-amber-300">{message}</p>}
  {watch&&view?.enabled&&<div className="grid gap-3 md:grid-cols-2">{view.providers.map(p=>{
   const fresh=p.observations.filter(q=>now>=q.receivedAtMs&&now-q.observedAtMs<=5000);
   const status=p.status==='OBSERVING'&&!fresh.length?'STALE':p.status;
   return <div key={p.provider} className="rounded-lg border border-slate-800 p-3">
    <div className="flex justify-between gap-2 text-xs"><strong>{p.provider==='BYBIT_WS'?'Bybit':'OKX'}</strong><span className={status==='OBSERVING'?'text-emerald-300':'text-amber-300'}>{status}</span></div>
    {fresh.length?fresh.map(q=><div key={q.symbol} className="mt-2 flex flex-wrap justify-between gap-2 font-mono text-xs text-slate-200"><span>{q.symbol}</span><span>{q.priceUSDT.toLocaleString('en-US',{maximumSignificantDigits:10})} USDT</span><span>{Math.floor((now-q.observedAtMs)/1000)}s old</span></div>):<p className="mt-2 text-xs text-slate-400">No fresh validated ticker.</p>}
   </div>;
  })}</div>}
 </section>;
}
