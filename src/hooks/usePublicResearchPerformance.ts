import { useEffect, useMemo, useState } from 'react';
import { SEEDED_CANONICAL_TRADE_LEDGER, summarizeVerifiedPerformance, type CanonicalTradeRecord } from '../lib/tradeLifecycleLedger';

/** Public research feed only; never reads private browser stores or seeded records. */
export function usePublicResearchPerformance(){
  const [apiRecords,setApiRecords]=useState<CanonicalTradeRecord[]>([]);
  const [publicFeedAvailable,setPublicFeedAvailable]=useState(false);
  useEffect(() => {
    let active=true;
    let pending:AbortController|null=null;
    const seedIds=new Set(SEEDED_CANONICAL_TRADE_LEDGER.map(r=>r.tradeId));
    const refresh=async()=>{
      if(!active||document.hidden||pending)return;
      const request=new AbortController();
      pending=request;
      const timeout=window.setTimeout(()=>request.abort(),10000);
      try{
        const response=await fetch('/api/public/trade-ledger',{cache:'no-store',signal:request.signal});
        if(!response.ok)throw Error('PUBLIC_LEDGER_UNAVAILABLE');
        const data=await response.json();
        if(data?.ok!==true||!Array.isArray(data.records))throw Error('INVALID_PUBLIC_LEDGER');
        if(!active)return;
        setApiRecords(data.records.filter((r:CanonicalTradeRecord)=>r && typeof r.tradeId==='string' && !seedIds.has(r.tradeId) && ['PAPER','DEMO'].includes(r.tradingMode) && ['SIGNAL_ONLY','EXECUTED_TRADE'].includes(r.recordClass)));
        setPublicFeedAvailable(true);
      }catch{if(active){setApiRecords([]);setPublicFeedAvailable(false);}}
      finally{window.clearTimeout(timeout);pending=null;}
    };
    void refresh();
    const interval=window.setInterval(refresh,30000);
    document.addEventListener('visibilitychange',refresh);
    return()=>{active=false;pending?.abort();window.clearInterval(interval);document.removeEventListener('visibilitychange',refresh);};
  }, []);

  const ledgerRecords = useMemo(()=>Array.from(new Map(apiRecords.map(r=>[r.tradeId,r])).values()),[apiRecords]);

  const performance = useMemo(
    () => summarizeVerifiedPerformance(ledgerRecords),
    [ledgerRecords]
  );

  return {ledgerRecords,performance,publicFeedAvailable};
}
