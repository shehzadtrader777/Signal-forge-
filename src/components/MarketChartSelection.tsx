import type { ReactNode } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { findNonCryptoChart } from '../lib/marketChartCatalog';

/** Selection plumbing only. Non-crypto provider is not licensed/configured here. */
export function MarketChartSelection({children}:{children:ReactNode}){
 const [params]=useSearchParams();
 const location=useLocation();
 const {user}=useApp();
 const navigate=useNavigate();
 const asset=findNonCryptoChart(params.get('marketAsset'));
 if(!asset)return <>{children}</>;
 return <section id="non-crypto-market-chart" className="scroll-mt-32 rounded-lg border border-[var(--sf-line)] bg-[var(--sf-panel)] p-5 text-[var(--sf-ink)]" aria-label={asset.label+' chart'}>
  <div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-xs text-[var(--sf-muted)]">{asset.market} · Research only</p><h2 className="text-xl font-semibold">{asset.label}</h2></div>
  <button type="button" className="forge-chrome-control px-3 text-xs" onClick={()=>{const next=new URLSearchParams(params);next.delete('marketAsset');navigate({pathname:location.pathname,search:next.toString()?'?'+next.toString():'',hash:location.pathname==='/dashboard'||(location.pathname==='/'&&!!user)?'#workspace-market-chart':'#live-market-overview'},{replace:true});}}>Back to crypto chart</button></div>
  <div className="mt-4 grid min-h-48 place-items-center rounded-lg border border-[var(--sf-line)] p-5 text-center" role="status">
   <div><p className="font-medium">Market data unavailable</p><p className="mt-2 text-xs text-[var(--sf-muted)]">A verified, licensed market-data provider is not connected. No prices, candles, trading signals or orders are simulated for this asset.</p></div>
  </div>
 </section>;
}
