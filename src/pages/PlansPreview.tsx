import { useEffect, useRef, useState } from 'react';
import { ForgeBrandMark } from '../components/ForgeBrandMark';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight, CheckCircle2, LockKeyhole, ShieldCheck, Sparkles } from 'lucide-react';
import '../styles/neoPremium.css';

/** Public plan information only. No checkout, fictional prices, or entitlement claims. */
export function PlansPreview() {
  const rail = useRef<HTMLDivElement>(null);
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    try { return localStorage.getItem('signal-forge-public-theme') === 'light' ? 'light' : 'dark'; }
    catch { return 'dark'; }
  });
  const [activePlan, setActivePlan] = useState(1);
  const changeTheme = (next: 'dark' | 'light') => {
    setTheme(next);
    try { localStorage.setItem('signal-forge-public-theme', next); } catch { /* storage unavailable */ }
  };
  useEffect(() => {
    const track = rail.current;
    const card = track?.children[1] as HTMLElement | undefined;
    if (!track || !card || track.scrollWidth <= track.clientWidth + 1) return;
    const left = track.scrollLeft + card.getBoundingClientRect().left - track.getBoundingClientRect().left - (track.clientWidth - card.offsetWidth) / 2;
    track.scrollTo({ left: Math.max(0, left), behavior: 'instant' });
  }, []);
  const movePlan = (index: number) => {
    const next = Math.min(2, Math.max(0, index));
    setActivePlan(next);
    const track = rail.current;
    const card = track?.children[next] as HTMLElement | undefined;
    if (track && card && track.scrollWidth > track.clientWidth + 1) {
      const left = track.scrollLeft + card.getBoundingClientRect().left - track.getBoundingClientRect().left - (track.clientWidth - card.offsetWidth) / 2;
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      track.scrollTo({ left: Math.max(0, left), behavior: reduced ? 'auto' : 'smooth' });
    }
  };
  const features = [
    { title: 'Explore', subtitle: 'Discover the workspace', points: ['Public feature overview', 'Platform safety explanations', 'Read-only Super Guide'] },
    { title: 'Research workspace', subtitle: 'Plan details under review', points: ['Customizable research views', 'Signal and chart exploration', 'Transparent simulated-mode labels'] },
    { title: 'Advanced workspace', subtitle: 'Not yet available for purchase', points: ['Additional tools subject to testing', 'Account-scoped controls', 'Separate verified release requirements'] },
  ] as const;
  return (
    <div className="neo-page" data-neo-theme={theme}>
      <div className="neo-container">
        <header className="neo-topbar" aria-label="Plans navigation">
          <Link to="/welcome" className="neo-brand"><ForgeBrandMark className="h-[34px] w-[34px]" /> Signal Forge</Link>
          <nav className="neo-toplinks" aria-label="Plans links">
            <div className="neo-theme-switch" role="group" aria-label="Appearance"><button type="button" aria-pressed={theme === 'dark'} onClick={() => changeTheme('dark')}>Dark Forge</button><button type="button" aria-pressed={theme === 'light'} onClick={() => changeTheme('light')}>Light Forge</button></div>
            <Link className="neo-mobile-visible" to="/welcome">Overview</Link>
            <Link to="/welcome#roadmap">Roadmap</Link>
            <Link to="/login" className="neo-pill">Login</Link>
          </nav>
        </header>
        <main className="pb-20">
          <section className="mx-auto max-w-3xl py-16 text-center sm:py-24">
            <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[var(--neo-accent)]"><Sparkles size={16}/> Transparent access</p>
            <h1 className="mt-5 text-4xl font-bold tracking-tight text-[var(--neo-ink)] sm:text-6xl">A workspace that grows with you.</h1>
            <p className="mt-5 text-base leading-8 text-[var(--neo-muted)]">We are preparing a clear plan structure. Prices, paid entitlements, trials, credit allowances and launch dates have not been approved. Nothing here initiates a purchase.</p>
          </section>
          <section className="space-y-4" aria-label="Planned access categories">
            <div className="flex items-center justify-center gap-3" role="group" aria-label="Browse plans">
              <button type="button" aria-label="Previous plan" disabled={activePlan === 0} onClick={() => movePlan(activePlan - 1)} className="neo-pill disabled:opacity-40"><ChevronLeft size={20}/></button>
              <span className="text-sm font-semibold" style={{ color: "var(--neo-muted)" }} aria-live="polite">{activePlan + 1} of {features.length}</span>
              <button type="button" aria-label="Next plan" disabled={activePlan === features.length - 1} onClick={() => movePlan(activePlan + 1)} className="neo-pill disabled:opacity-40"><ChevronRight size={20}/></button>
            </div>
            <div ref={rail} className="relative flex snap-x snap-mandatory gap-5 overflow-x-auto px-[7%] py-8 lg:grid lg:grid-cols-3 lg:overflow-visible lg:px-5" onScroll={() => { const track = rail.current; if (!track || track.scrollWidth <= track.clientWidth + 1) return; const center = track.getBoundingClientRect().left + track.clientWidth / 2; const cards = Array.from(track.children); const nearest = cards.reduce((best, item, index) => Math.abs(item.getBoundingClientRect().left + item.clientWidth / 2 - center) < Math.abs(cards[best].getBoundingClientRect().left + cards[best].clientWidth / 2 - center) ? index : best, 0); setActivePlan(nearest); }}>
            {features.map((plan, index) => (
              <article key={plan.title} className={`flex w-full min-w-0 shrink-0 snap-center flex-col rounded-[28px] border p-6 transition-transform motion-reduce:transition-none lg:w-auto sm:p-8 ${activePlan === index ? "lg:-translate-y-2" : ""}`} style={{ background: "var(--neo-surface)", borderColor: "color-mix(in srgb, var(--neo-muted) 25%, transparent)", boxShadow: "var(--neo-shadow)" }}>
                <span className="text-xs font-bold uppercase tracking-widest text-[var(--neo-accent)]">{index === 0 ? 'Public overview' : 'Planned · Not for sale'}</span>
                <h2 className="mt-4 text-2xl font-bold text-[var(--neo-ink)]">{plan.title}</h2>
                <p className="mt-2 text-sm text-[var(--neo-muted)]">{plan.subtitle}</p>
                <p className="mt-6 border-b border-[color:var(--neo-muted)]/30 pb-5 text-2xl font-bold text-[var(--neo-ink)]">{index === 0 ? 'Explore features' : 'Pricing pending'}</p>
                <ul className="mt-5 flex-1 space-y-4">
                  {plan.points.map(point => <li className="flex items-start gap-3 text-sm leading-6 text-[var(--neo-muted)]" key={point}><CheckCircle2 className="mt-0.5 shrink-0 text-[var(--neo-accent)]" size={17}/>{point}</li>)}
                </ul>
                <Link to={index === 0 ? '/welcome' : '/welcome#roadmap'} className="mt-8 inline-flex items-center justify-center gap-2 rounded-xl neo-btn neo-btn-primary px-5 py-3 text-sm font-semibold">
                  {index === 0 ? 'Explore Signal Forge' : 'View roadmap'} <ArrowRight size={16}/>
                </Link>
              </article>
            ))}
            </div>
          </section>
          <section className="mt-10 rounded-3xl border p-6 sm:p-8" style={{ background: "var(--neo-surface)", borderColor: "color-mix(in srgb, var(--neo-muted) 25%, transparent)" }}>
            <div className="flex items-center gap-3 text-[var(--neo-ink)]"><ShieldCheck size={23}/><h2 className="text-lg font-bold">Important release safeguards</h2></div>
            <p className="mt-3 text-sm leading-7 text-[var(--neo-muted)]">Research features do not guarantee trading returns. Paper, demo and live environments require separate verified controls. No subscription purchase, credit charge, external exchange action or live-trading unlock is connected to this page.</p>
            <p className="mt-3 flex items-center gap-2 text-xs font-medium text-[var(--neo-muted)]"><LockKeyhole size={15}/> No payment information is collected here.</p>
          </section>
        </main>
      </div>
    </div>
  );
}
