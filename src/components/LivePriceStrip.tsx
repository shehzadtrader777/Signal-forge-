import { memo, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { RefreshCw } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { NON_CRYPTO_CHARTS } from '../lib/marketChartCatalog';
import { rankDisplayCoins } from '../lib/workspaceMarketUniverse';
import { TRACKED_COINS, formatCryptoPrice } from '../lib/marketData';

export const LivePriceStrip = memo(function LivePriceStrip({compact=false}:{compact?:boolean}) {
  const [paused,setPaused]=useState(false);
  const {
    user,
    allKnownCoins,
    tickers,
    selectedSymbol,
    setSelectedSymbol,
    wsConnected,
    liveFeedModulesEnabled,
    telemetryMetrics,
    resyncing,
    resyncAllTelemetry,
  } = useApp();

  const location = useLocation();
  const navigate = useNavigate();
  const openAssetChart = (symbol: string, nonCrypto=false) => {
    const params=new URLSearchParams(location.search);
    if(nonCrypto)params.set('marketAsset',symbol);else {params.delete('marketAsset');setSelectedSymbol(symbol);}
    const publicPage = !user || location.pathname === '/home' || location.pathname === '/welcome';
    const inChartPage=['/','/home','/welcome'].includes(location.pathname) || (!!user && location.pathname==='/dashboard');
    const target=inChartPage?location.pathname:publicPage?'/home':'/dashboard';
    const anchor=nonCrypto?'non-crypto-market-chart':publicPage?'live-market-overview':'workspace-market-chart';
    const search=params.toString();
    navigate({pathname:target,search:search?'?'+search:'',hash:'#'+anchor});
    if(inChartPage && !nonCrypto && !new URLSearchParams(location.search).has('marketAsset')){
      document.getElementById(anchor)?.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});
    }
  };

  const latencyReadout = telemetryMetrics.lastLatencyMs || telemetryMetrics.avgLatencyMs;

  const tickerItems = useMemo(
    () =>
      rankDisplayCoins(allKnownCoins,tickers,TRACKED_COINS).map((coin) => {
        const ticker = tickers[coin.symbol];
        if (!ticker || !Number.isFinite(ticker.price) || ticker.price<=0 || !Number.isFinite(ticker.change24hPercent)) return null;
        return {
          symbol: coin.symbol,
          baseAsset: coin.baseAsset,
          price: ticker.price,
          change24hPercent: ticker.change24hPercent,
          isLive: ticker.isLiveWs === true,
        };
      }).filter((item): item is NonNullable<typeof item> => item !== null),
    [allKnownCoins,tickers]
  );

  return (
    <section
      aria-label="Live Cryptocurrency Prices"
      data-testid="live-price-strip"
      className="border-b border-slate-800/80 bg-[#0d1323] forge-widget-contain"
    >
      <div className="mx-auto flex max-w-[1440px] items-center gap-3 px-4 py-2 sm:px-6 lg:px-8">
        {/* Left Feed Anchor & Force Resync */}
        <div className={compact?"hidden":"hidden sm:flex items-center gap-2.5 shrink-0 pr-3 border-r border-slate-800"}>
          <span
            className={`h-2 w-2 rounded-full ${
              !liveFeedModulesEnabled
                ? 'bg-slate-500'
                : wsConnected
                ? 'bg-emerald-400'
                : 'bg-amber-400'
            }`}
            aria-hidden="true"
          />
          <div className="flex flex-col leading-tight">
            <span className="text-xs font-medium text-slate-300 whitespace-nowrap">
              {!liveFeedModulesEnabled
                ? 'Spot Feed Paused'
                : wsConnected
                ? 'Binance Spot Live'
                : telemetryMetrics.fallbackEnforced
                ? 'Cached / Simulated (Not Live)'
                : 'Spot Syncing'}
            </span>
            <span className="font-mono text-[10px] text-slate-500 tabular-nums whitespace-nowrap">
              {!liveFeedModulesEnabled
                ? 'Low-Lag Mode · Signals Active'
                : `${latencyReadout > 0 ? `${latencyReadout}ms` : 'calibrating'} · E${telemetryMetrics.syncEpoch} · ${Math.round(telemetryMetrics.pollIntervalMs / 1000)}s`}
            </span>
          </div>
          <button
            type="button"
            onClick={() => resyncAllTelemetry()}
            disabled={resyncing}
            aria-label="Force telemetry resync"
            title="Flush WebSocket buffers, enforce deterministic fallback, and force immediate resync"
            className="forge-chrome-control inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium text-slate-300 hover:border-[#3b82f6] hover:text-white disabled:opacity-60 cursor-pointer whitespace-nowrap"
          >
            <RefreshCw
              className={`h-3 w-3 ${resyncing ? 'animate-spin text-[#3b82f6]' : ''}`}
              aria-hidden="true"
            />
            <span>{resyncing ? 'Syncing' : 'Force Resync'}</span>
          </button>
        </div>

        {/* Continuously Animated Seamless Marquee Track */}
        <div className="forge-ticker-marquee forge-ticker-mask relative flex-1 min-w-0 overflow-x-auto py-0.5">
          <div
            data-testid="live-ticker-marquee-track"
            className="forge-ticker-track items-center gap-2"
            style={paused?{animation:"none"}:undefined}
          >
            {[0, 1].map((dupIndex) => (
              <div
                key={dupIndex}
                aria-hidden={dupIndex === 1 ? true : undefined}
                className="flex items-center gap-2 pr-2 shrink-0"
              >
                {tickerItems.map((item) => {
                  const isSelected = !new URLSearchParams(location.search).has("marketAsset") && selectedSymbol === item.symbol;
                  const isUp = item.change24hPercent >= 0;

                  return (
                    <button
                      key={`${dupIndex}-${item.symbol}`}
                      type="button"
                      tabIndex={dupIndex === 1 ? -1 : 0}
                      data-symbol={item.symbol}
                      aria-label={`Open ${item.symbol} chart${item.isLive?"":" (reference quote)"}`}
                      aria-pressed={isSelected}
                      onClick={() => openAssetChart(item.symbol)}
                      className={`forge-chrome-control flex items-center gap-2.5 px-3 py-1.5 text-left transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                        isSelected
                          ? 'border-[var(--sf-muted)] bg-[var(--sf-raised)] text-[var(--sf-ink)]'
                          : 'border-slate-800/80 bg-[#111827] text-slate-300 hover:border-slate-700 hover:text-white'
                      }`}
                    >
                      <span className="text-xs font-semibold tracking-tight">{item.baseAsset}{!item.isLive && <span className="ml-1 text-[10px] text-slate-400">Ref</span>}</span>
                      <span className="font-mono text-xs tabular-nums text-slate-100">
                        ${formatCryptoPrice(item.price)}
                      </span>
                      <span
                        className={`font-mono text-xs tabular-nums font-medium ${
                          isUp ? 'text-emerald-400' : 'text-rose-400'
                        }`}
                      >
                        {isUp ? '+' : ''}
                        {item.change24hPercent.toFixed(2)}%
                      </span>
                    </button>
                  );
                })}
                {NON_CRYPTO_CHARTS.filter(a=>["EUR/USD","GBP/USD","USD/JPY","AAPL","MSFT","NVDA"].includes(a.label)).map(a=><button key={dupIndex+"-"+a.id} type="button" tabIndex={dupIndex===1?-1:0} aria-pressed={new URLSearchParams(location.search).get("marketAsset")===a.id} aria-label={"Open "+a.label+" chart (provider unavailable)"} onClick={()=>openAssetChart(a.id,true)} className="forge-chrome-control flex items-center gap-2 px-3 py-1.5 whitespace-nowrap"><span>{a.label}</span><span className="text-[10px] text-slate-400">No feed</span></button>)}
              </div>
            ))}
          </div>
          {!tickerItems.length && <p role="status" className="text-xs text-slate-400">Market quotes unavailable</p>}
        </div>
        <button type="button" className="forge-chrome-control shrink-0 px-2 text-xs" aria-label={paused?"Resume market ticker":"Pause market ticker"} aria-pressed={paused} onClick={()=>setPaused(v=>!v)}>{paused?"▶":"Ⅱ"}</button>
      </div>
    </section>
  );
});
