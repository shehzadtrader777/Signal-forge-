import { useEffect, useRef, useState } from 'react';
import { apiFetch } from '../lib/apiClient';
import { parseScopedAccountInventory, isMatchingPreflight, type DemoAccountOption } from '../lib/scopedAccountPreview';
import type { SupportedExchangeId } from '../lib/platformArchitecture';
const exchanges:SupportedExchangeId[]=['BINANCE','BYBIT','OKX','KRAKEN'];
/** Read-only account eligibility preview; deliberately separate from current execution mode. */
export function ScopedAccountPreflightPanel({signedIn}:{signedIn:boolean}) {
  const [mode,setMode]=useState<'PAPER'|'DEMO'>('PAPER');
  const [exchange,setExchange]=useState<SupportedExchangeId>('BINANCE');
  const [accountId,setAccountId]=useState('');
  const [accounts,setAccounts]=useState<DemoAccountOption[]>([]);
  const [busy,setBusy]=useState(false);
  const [available,setAvailable]=useState(false);
  const [message,setMessage]=useState('');
  const [accepted,setAccepted]=useState(false);
  const generation=useRef(0);
  useEffect(()=>()=>{generation.current+=1;},[]);
  const clear=()=>{setMessage('');setAccepted(false);};
  const refresh=async()=>{
    const request=++generation.current;
    setBusy(true);setAvailable(false);setAccounts([]);setAccountId('');clear();
    try{
      const res=await apiFetch('/api/exchanges/accounts');
      const data=await res.json();
      if(request!==generation.current)return;
      const options=res.ok?parseScopedAccountInventory(data):null;
      if(options===null){setMessage(data.code==='ACCOUNT_PREFLIGHT_DISABLED'?'Account preview disabled on server.':'Verified inventory unavailable.');return;}
      setAccounts(options);setAvailable(true);
      setMessage(options.length?'Verified demo metadata loaded.':'No eligible demo accounts enrolled. Paper preview is available.');
    }catch{if(request===generation.current)setMessage('Inventory unavailable.');}
    finally{if(request===generation.current)setBusy(false);}
  };
  const check=async()=>{
    const request=++generation.current;
    const selection={mode,exchange:mode==='DEMO'?exchange:null,accountId:mode==='DEMO'?accountId:null};
    setBusy(true);clear();
    try{
      const res=await apiFetch('/api/exchanges/accounts/preflight',{method:'POST',body:JSON.stringify(selection)});
      const data=await res.json();
      if(request!==generation.current)return;
      const ok=res.ok&&isMatchingPreflight(data,selection);
      setAccepted(ok);setMessage(ok?'Selection eligible for staging review. No environment changed and no orders authorized.':'Selection unavailable or denied. No environment changed.');
    }catch{if(request===generation.current)setMessage('Preflight unavailable. No environment changed.');}
    finally{if(request===generation.current)setBusy(false);}
  };
  const options=accounts.filter(a=>a.exchange===exchange);
  return <section aria-label="Scoped account selection preview" className="mx-5 mt-5 rounded-xl border border-slate-800 bg-[#0d1323] p-4 space-y-3">
    <h3 className="text-sm font-semibold text-white">Account selection · staging preflight</h3>
    <p className="text-xs text-slate-400">Validate eligibility only. This preview does not switch the active trading environment, enroll credentials, or authorize orders.</p>
    <div className="flex flex-wrap gap-2" role="group" aria-label="Preview mode">
      {(['PAPER','DEMO'] as const).map(m=><button key={m} type="button" disabled={busy||!signedIn} aria-pressed={mode===m} onClick={()=>{setMode(m);setAccountId('');clear();}} className="rounded-md border border-slate-600 px-3 py-2 text-xs text-white disabled:opacity-50">{m==='PAPER'?'Paper simulator':'Demo exchange'}</button>)}
      <button type="button" disabled className="rounded-md border border-amber-500/40 px-3 py-2 text-xs text-amber-300 opacity-70">Live · locked</button>
    </div>
    <button type="button" disabled={busy||!signedIn} onClick={()=>void refresh()} className="rounded-md border border-slate-600 px-3 py-2 text-xs text-white disabled:opacity-50">Load my demo accounts</button>
    {mode==='DEMO'&&<div className="flex flex-wrap gap-3">
      <label className="text-xs text-slate-300">Exchange <select disabled={busy||!available} value={exchange} onChange={e=>{setExchange(e.target.value as SupportedExchangeId);setAccountId('');clear();}} className="rounded border border-slate-700 bg-[#0a0e1a] p-2">{exchanges.map(x=><option key={x}>{x}</option>)}</select></label>
      <label className="text-xs text-slate-300">My demo account <select disabled={busy||!available} value={accountId} onChange={e=>{setAccountId(e.target.value);clear();}} className="rounded border border-slate-700 bg-[#0a0e1a] p-2"><option value="">Select account</option>{options.map(x=><option key={x.id} value={x.id}>{x.id}</option>)}</select></label>
    </div>}
    <button type="button" data-testid="scoped-account-preflight-btn" disabled={busy||!signedIn||(mode==='DEMO'&&(!available||!options.some(a=>a.id===accountId)))} onClick={()=>void check()} className="rounded-md border border-slate-600 px-3 py-2 text-xs font-semibold text-white disabled:opacity-50">{busy?'Checking…':'Validate selection'}</button>
    {!signedIn&&<p className="text-xs text-amber-300">Sign in with a verified email to use account preview.</p>}
    {message&&<p role="status" className={accepted?'text-xs text-emerald-300':'text-xs text-slate-300'}>{message}</p>}
  </section>;
}
