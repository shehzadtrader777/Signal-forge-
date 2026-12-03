import { usePublicResearchPerformance } from '../hooks/usePublicResearchPerformance';
import { MarketChartSelection } from '../components/MarketChartSelection';
import { NewsIntelligencePreview } from '../components/NewsIntelligencePreview';
import { MarketExpansionRoadmap } from '../components/MarketExpansionRoadmap';
import { LivePriceStrip } from '../components/LivePriceStrip';
import { PublicLiveMarketOverview } from '../components/PublicLiveMarketOverview';
import { SentinelHero } from '../components/SentinelHero';
import { ForgeBrandMark } from '../components/ForgeBrandMark';
import { FooterSocialPreview } from '../components/FooterSocialAndContact';
import { useForgeAppearance } from '../context/ForgeAppearance';
import { Link } from 'react-router-dom';
import { Activity, ArrowUpRight, BarChart3, Blocks, ChartCandlestick, LockKeyhole, MoveRight, Palette, ShieldCheck, SlidersHorizontal, Sparkles, Wallet } from 'lucide-react';
import '../styles/neoPremium.css';
import { GuideOnlyAssistant } from '../components/GuideOnlyAssistant';

/** Public product preview. All cards illustrate capabilities, never fabricated P&L. */
export function PremiumLanding() {
  const {theme,changeTheme}=useForgeAppearance();
  const {performance,publicFeedAvailable}=usePublicResearchPerformance();
  return (
    <div className="neo-page" data-neo-theme={theme} data-forge-theme={theme} data-design-variant="INSTITUTIONAL_SLATE">
      <div className="neo-container">
        <header className="neo-topbar" aria-label="Welcome navigation">
          <Link to="/welcome" className="neo-brand"><ForgeBrandMark className="h-[34px] w-[34px]" animate /> Signal Forge</Link>
          <div className="neo-theme-switch" role="group" aria-label="Appearance"><button type="button" aria-pressed={theme === "dark"} onClick={() => changeTheme("dark")}>Dark Forge</button><button type="button" aria-pressed={theme === "light"} onClick={() => changeTheme("light")}>Light Forge</button></div>
          <details className="neo-compact-menu"><summary>Menu</summary><nav className="neo-toplinks" aria-label="Landing links">
            <a href="#features">Features</a>
            <a href="#workspace">Workspace</a>
            <Link to="/trading-desk">Trading Desk</Link>
            <a className="neo-mobile-visible" href="#roadmap">Roadmap</a>
            <a href="#news-intelligence">News Lab</a>
            <a href="#guide">Super Guide</a>
            <Link className="neo-mobile-visible" to="/pricing">Plans</Link>
            <Link className="neo-pill" to="/login">Login</Link>
          </nav></details>
        </header>
        <LivePriceStrip compact />

        <main>
          <section className="neo-hero" aria-labelledby="neo-hero-title">
            <div className="neo-hero-copy">
              <p className="neo-eyebrow"><Sparkles size={15} aria-hidden="true" /> INTELLIGENT MARKET WORKSPACE</p>
              <h1 id="neo-hero-title">Read the market.<br /><span>Make clarity your edge.</span></h1>
              <p className="neo-lead">A crypto-first research workspace for signal analysis, thoughtful portfolio insights and transparent paper-to-demo comparison. Built to expand into new markets without changing your workflow.</p>
              <div className="neo-cta-row">
                <Link to="/login?mode=signup" className="neo-btn neo-btn-primary">Get Started <MoveRight size={17} aria-hidden="true" /></Link>
                <Link to="/login" className="neo-btn neo-btn-secondary">Login <ArrowUpRight size={16} aria-hidden="true" /></Link>
                <Link to="/trading-desk" data-testid="landing-trading-desk" className="neo-btn neo-btn-secondary">Trading Desk <ArrowUpRight size={16} aria-hidden="true" /></Link>
              </div>
              <p className="neo-smallprint"><ShieldCheck size={15} aria-hidden="true" /> Paper-first by design. Live trading is locked until separately authorized and verified.</p>
            </div>
            <div className="neo-showcase" aria-label="Public research overview">
              <SentinelHero />
              <div className="neo-mini-label"><span className="neo-status-dot" /> PUBLIC RESEARCH <span>Paper / Demo only</span></div>
              <div className="neo-preview-card">
                <div className="neo-preview-top"><div><p className="neo-eyebrow">AT A GLANCE</p><h2>Markets, organized.</h2></div><BarChart3 size={25} aria-hidden="true" /></div>
                <div className="neo-preview-metrics" data-testid="welcome-public-research-metrics">
                  <div><p>Published signals</p><strong>{publicFeedAvailable?performance.publishedSignalsCount:'—'}</strong><small>Signal-only records</small></div>
                  <div><p>Closed research trades</p><strong>{publicFeedAvailable?performance.closedExecutedCount:'—'}</strong><small>Paper / Demo</small></div>
                  <div><p>Reported win rate</p><strong>{publicFeedAvailable&&performance.verifiedWinRatePct!==null?performance.verifiedWinRatePct+'%':'—'}</strong><small>Closed records only</small></div>
                  <div><p>Reported net P&amp;L</p><strong>{publicFeedAvailable&&performance.closedExecutedCount>0?'$'+performance.netRealizedPnlAfterFeesUsd.toFixed(2):'—'}</strong><small>Not real-money returns</small></div>
                </div>
                <p className="neo-micro-note">{publicFeedAvailable?'Server-published research records; example records excluded. No independent settlement verification.':'Public research feed unavailable; no substitute figures.'}</p>
              </div>
              <div className="neo-preview-bottom"><div><ChartCandlestick size={19} /> Smart charts</div><div><LockKeyhole size={19}/> Risk controls</div></div>
            </div>
          </section>

          <section id="features" className="neo-section" aria-labelledby="neo-feature-title">
            <div className="neo-section-heading"><p className="neo-eyebrow">DESIGNED AROUND YOU</p><h2 id="neo-feature-title">Everything important. Nothing in the way.</h2><p>Built for faster understanding, not more distracting panels.</p></div>
            <div className="neo-feature-grid">
              {[
                {icon: <Blocks size={23}/>,title:'Customizable widgets',text:'Arrange your market, signals and portfolio workspace around your own workflow.'},
                {icon: <Activity size={23}/>,title:'Clear market analytics',text:'Inspect data freshness, timeframe and provenance before acting on any signal.'},
                {icon: <Wallet size={23}/>,title:'Transparent portfolios',text:'Keep simulated and sandbox financial outcomes distinct. Real-money execution remains locked.'},
                {icon: <SlidersHorizontal size={23}/>,title:'Signal quick view',text:'Open an in-page smart chart for each signal, with entry, stop and target context.'},
                {icon: <Palette size={23}/>,title:'Personal themes',text:'Choose refined, readable workspaces with soft depth and accessible contrast.'},
                {icon: <ShieldCheck size={23}/>,title:'Security first',text:'Verified authentication, protected data and safety gates take priority over automation.'},
              ].map(item => <article key={item.title} className="neo-feature-card"><span className="neo-feature-icon">{item.icon}</span><h3>{item.title}</h3><p>{item.text}</p></article>)}
            </div>
          </section>

          <MarketChartSelection><PublicLiveMarketOverview /></MarketChartSelection>
          <MarketExpansionRoadmap />
          <NewsIntelligencePreview />

          <GuideOnlyAssistant />

          <section id="workspace" className="neo-last-cta">
            <div><p className="neo-eyebrow">YOUR WORKSPACE. YOUR PACE.</p><h2>One place to see what matters.</h2><p>Build a personalized, paper-first market research workflow with transparent data and thoughtful controls.</p></div>
            <Link to="/login?mode=signup" className="neo-btn neo-btn-primary">Create your workspace <MoveRight size={17}/></Link>
          </section>
          <section id="pricing" className="neo-section"><h2>Choose your workspace</h2><p className="neo-micro-note">Planned access categories. Prices are not yet approved.</p><div className="neo-feature-grid">{["Explore","Research workspace","Advanced workspace"].map(label=><article className="neo-feature-card" key={label}><h3>{label}</h3><p>{label==="Explore"?"Public product overview":"Planned access · not for sale"}</p><Link className="neo-btn neo-btn-secondary" to="/pricing">View plan</Link></article>)}</div></section>
        </main>
        <footer className="neo-landing-footer"><span>© {new Date().getFullYear()} Signal Forge</span><span>Financial tools are informational; no performance is guaranteed.</span><FooterSocialPreview /></footer>
      </div>
    </div>
  );
}
