import { useState } from 'react';
import { Activity, CalendarClock, ShieldCheck, ArrowRight, LockKeyhole } from 'lucide-react';
import '../styles/newsIntelligencePreview.css';

const SCENARIOS = [
  {id:'hot', label:'Above forecast', bias:'Potential USD strength', direction:'EUR/USD downside scenario', explanation:'If headline and core CPI both exceed expectations, a rate-sensitive market may favor the dollar. Positioning and conflicting news can reverse the response.'},
  {id:'inline', label:'In line', bias:'No directional edge', direction:'Withhold a directional hypothesis', explanation:'If inflation matches expectations, other releases, positioning and market liquidity may dominate. No directional signal should be forced.'},
  {id:'cool', label:'Below forecast', bias:'Potential USD weakness', direction:'EUR/USD upside scenario', explanation:'If headline and core CPI both undershoot expectations, a rate-sensitive market may weigh on the dollar. The actual reaction still requires confirmation.'},
] as const;
type ScenarioId=typeof SCENARIOS[number]['id'];

/** Educational public illustration only. No API, market feed, model inference,
 * prediction probabilities, actual prices, subscription or execution action. */
export function NewsIntelligencePreview(){
 const [selected,setSelected]=useState<ScenarioId>('inline');
 const scenario=SCENARIOS.find(s=>s.id===selected)??SCENARIOS[1];
 return <section className="sf-news" id="news-intelligence" aria-labelledby="sf-news-title" data-testid="news-intelligence-preview">
  <div className="sf-news-copy">
   <p className="sf-news-kicker"><Activity size={15} aria-hidden="true"/> MACRO INTELLIGENCE · PHASE 02</p>
   <h2 id="sf-news-title">Understand the event.<br/><span>Not just the candle.</span></h2>
   <p className="sf-news-lead">A planned Forex research layer connecting economic calendars, conditional news scenarios and historical reaction studies. Designed to distinguish evidence from uncertainty.</p>
   <ol className="sf-news-process">
    <li><CalendarClock size={21} aria-hidden="true"/><div><h3>Before the release</h3><p>Review consensus and possible scenarios.</p></div></li>
    <li><Activity size={21} aria-hidden="true"/><div><h3>At the release</h3><p>Compare actual and forecast; check conflicting news.</p></div></li>
    <li><ShieldCheck size={21} aria-hidden="true"/><div><h3>After the release</h3><p>Study 1, 5 and 15-minute reactions and calibrate against unseen events.</p></div></li>
   </ol>
   <a className="sf-news-roadmap-link" href="#roadmap">Explore the market roadmap <ArrowRight size={16} aria-hidden="true"/></a>
  </div>
  <div className="sf-news-panel">
   <div className="sf-news-panel-header"><span className="sf-news-kicker">SCENARIO LAB</span><span className="sf-news-status">Concept preview</span></div>
   <div className="sf-news-event"><div><p>US inflation · CPI / Core CPI</p><h3>EUR/USD</h3></div><span className="sf-news-impact">High impact</span></div>
   <p className="sf-news-question" id="sf-news-question">What if the release differs from consensus?</p>
   <div className="sf-news-options" role="group" aria-labelledby="sf-news-question">
    {SCENARIOS.map(s=><button key={s.id} type="button" aria-pressed={selected===s.id} onClick={()=>setSelected(s.id)}>{s.label}</button>)}
   </div>
   <div className="sf-news-response" aria-live="polite" aria-atomic="true" data-testid="news-scenario-response">
    <p className="sf-news-kicker">CONDITIONAL HYPOTHESIS</p><h3>{scenario.bias}</h3><p className="sf-news-direction">{scenario.direction}</p><p>{scenario.explanation}</p>
   </div>
   <div className="sf-news-window" aria-label="Planned historical reaction windows"><span>EVENT STUDY</span><span>1m</span><span>5m</span><span>15m</span></div>
   <p className="sf-news-note"><LockKeyhole size={15} aria-hidden="true"/> Hypothetical education only. No actual release data, calibrated probabilities or live signal. Forex is not released; no broker connection.</p>
  </div>
 </section>;
}
