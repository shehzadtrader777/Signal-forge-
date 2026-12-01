import {useEffect,useRef,useState} from 'react';
import {apiFetch} from '../lib/apiClient';
import {auth} from '../lib/firebase';
import {projectDeskApprovalHistory} from '../lib/tradingDeskApprovalHistory';
import type {ScalpInterval} from '../lib/scalpResearch';
import {CoinMark} from './SignalTimeMetadata';
import {signalAgeLabel} from '../lib/signalTimeMetadata';
export function DeskApprovalHistory({symbols,interval}:{symbols:readonly string[];interval:ScalpInterval}){
 const [history,setHistory]=useState<ReturnType<typeof projectDeskApprovalHistory>|null>(null);
 const [checked,setChecked]=useState(0),[now,setNow]=useState(Date.now),[busy,setBusy]=useState(false),[error,setError]=useState(false);
 const pending=useRef<AbortController|null>(null),identity=useRef<typeof auth.currentUser>(null);
 useEffect(()=>{
  const timer=window.setInterval(()=>{setNow(Date.now());if(identity.current&&auth.currentUser!==identity.current){pending.current?.abort();pending.current=null;identity.current=null;setHistory(null);setBusy(false);}},1000);
  return()=>{window.clearInterval(timer);pending.current?.abort();pending.current=null;identity.current=null;};
 },[]);
 async function refresh(){
  if(pending.current||!auth.currentUser)return;
  const caller=auth.currentUser,controller=new AbortController();pending.current=controller;identity.current=caller;setHistory(null);setBusy(true);setError(false);
  const timeout=window.setTimeout(()=>controller.abort(),10000);
  try{
   const response=await apiFetch('/api/public-signals/feed',{signal:controller.signal});
   if(!response.ok)throw Error('UNAVAILABLE');
   const payload:unknown=await response.json();
   if(pending.current===controller&&!controller.signal.aborted&&auth.currentUser===caller){const t=Date.now();setHistory(projectDeskApprovalHistory(payload,symbols,interval,t));setChecked(t);setNow(t);}
  }catch{if(pending.current===controller&&auth.currentUser===caller)setError(true);}
  finally{window.clearTimeout(timeout);if(pending.current===controller){pending.current=null;setBusy(false);}}
 }
 const fresh=history&&identity.current===auth.currentUser&&now>=checked&&now-checked<=30000;
 return <div className="rounded-xl border border-slate-700 p-4 space-y-3" aria-label="Existing approval history">
  <div className="flex flex-wrap gap-2 items-center justify-between"><h3 className="font-bold text-sm">Existing approval history</h3><button type="button" disabled={busy} onClick={()=>void refresh()} className="rounded-lg border border-slate-600 px-3 py-1.5 text-xs disabled:opacity-50">{busy?'Checking…':'Refresh approvals'}</button></div>
  <p className="text-xs text-slate-400">Read-only records from the existing public publication gate, filtered to selected pairs and interval. Approval does not establish a current entry, freshness, or execution permission.</p>
  {error?<p className="text-xs text-amber-200">Approval feed unavailable.</p>:fresh&&history.status==='APPROVAL_HISTORY_ONLY'?history.records.length?history.records.map(r=><div key={r.signalId} className="rounded-lg border border-slate-800 p-3 space-y-1"><div className="flex gap-2 items-center"><CoinMark symbol={r.symbol}/><span className="font-semibold text-sm">{r.symbol.replace('USDT','/USDT')}</span><span className="ml-auto text-xs text-slate-400">{r.interval} · recorded {r.side}</span></div><p className="text-xs text-slate-300">{r.strategyName}</p><p className="text-xs text-slate-400">Created · {signalAgeLabel(r.createdAtIso,now)} · Approved · {signalAgeLabel(r.approvedAtIso,now)}</p><p className="text-xs text-slate-400" title={r.approvedAtIso}>Historical record only · not an active trade</p></div>):<p className="text-xs text-slate-400">No matching published approvals.</p>:fresh?<p className="text-xs text-slate-400">Publication withheld or feed invalid.</p>:<p className="text-xs text-slate-400">{history?'Snapshot expired. Refresh to see current approval history.':'Refresh to inspect existing approvals.'}</p>}
 </div>;
}
