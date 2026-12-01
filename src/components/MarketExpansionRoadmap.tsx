import { Bitcoin, Globe2, ChartCandlestick, LockKeyhole } from 'lucide-react';
import { MARKET_ROADMAP } from '../lib/marketRoadmap';
import '../styles/marketRoadmap.css';

const icons = { CRYPTO: Bitcoin, FOREX: Globe2, OPTIONS_BINARY: ChartCandlestick };

export function MarketExpansionRoadmap() {
  return <section id="roadmap" className="sf-market-roadmap" aria-labelledby="roadmap-title" data-testid="market-expansion-roadmap">
    <header className="sf-roadmap-heading">
      <p className="sf-roadmap-kicker">THE SIGNAL FORGE JOURNEY</p>
      <h2 id="roadmap-title">One platform. Three market phases.</h2>
      <p>Starting with crypto, expanding carefully into new markets through independent research modules. Future phases are not available yet.</p>
    </header>
    <ol className="sf-roadmap-grid">
      {MARKET_ROADMAP.map(phase => {
        const Icon = icons[phase.id];
        return <li key={phase.id} className="sf-roadmap-step" data-market={phase.id} data-release={phase.release}>
          <article className="sf-roadmap-card">
            <div className="sf-roadmap-top"><span className="sf-roadmap-icon"><Icon size={22} aria-hidden="true"/></span><span className="sf-roadmap-number">PHASE {phase.phase}</span></div>
            <p className="sf-roadmap-status">{phase.release === 'NOT_RELEASED' && <LockKeyhole size={12} aria-hidden="true"/>}{phase.status}</p>
            <h3>{phase.title}</h3>
            <p className="sf-roadmap-scope">{phase.scope}</p>
            <p className="sf-roadmap-detail">{phase.description}</p>
            <p className="sf-roadmap-foot">{phase.details}</p>
          </article>
        </li>;
      })}
    </ol>
    <p className="sf-roadmap-disclosure"><LockKeyhole size={15} aria-hidden="true"/> No future market is enabled by this roadmap. No launch dates, returns or execution permissions are promised. LIVE trading remains locked.</p>
  </section>;
}
