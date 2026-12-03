import { useEffect, useId, useRef, useState } from 'react';
import '../styles/forgeHero.css';

/** Local brand art with decorative, non-market-data motion. Public pages only. */
export function SentinelHero() {
  const [failed,setFailed] = useState(false);
  const [paused,setPaused] = useState(false);
  const id=useId();
  const scene=useRef<HTMLElement>(null);
  const [visible,setVisible]=useState(true);
  const [pageVisible,setPageVisible]=useState(true);
  useEffect(()=>{
    const onVisibility=()=>setPageVisible(!document.hidden);
    onVisibility();document.addEventListener('visibilitychange',onVisibility);
    const observer=typeof IntersectionObserver==='undefined'?null:new IntersectionObserver(([entry])=>setVisible(entry.isIntersecting),{threshold:0.01});
    if(scene.current)observer?.observe(scene.current);
    return()=>{observer?.disconnect();document.removeEventListener('visibilitychange',onVisibility);};
  },[]);
  return (
    <figure ref={scene} className="forge-sentinel forge-hero-scene" data-offscreen={!visible||!pageVisible?"true":"false"} data-testid="sentinel-hero" data-motion={paused?'paused':'running'}>
      <div className="forge-sentinel-frame">
        {!failed && <img src="/Neon%20Signal%20Forge%20Trading%20Robot.png" alt="Signal Forge metallic AI sentinel with its original diamond emblem and laptop" decoding="async" onError={()=>setFailed(true)} />}
        <div className="forge-hero-hologram" aria-hidden="true">
          <svg viewBox="0 0 180 180">
            <defs><clipPath id={id}><circle cx="90" cy="90" r="69"/></clipPath></defs>
            <circle cx="90" cy="90" r="70" fill="#0b111b" fillOpacity=".88" stroke="currentColor"/>
            <g clipPath={`url(#${id})`}>
              {[30,55,90,125,150].map(y=><ellipse key={y} cx="90" cy={y} rx="68" ry="13" fill="none" stroke="currentColor" strokeOpacity=".22"/>)}
              <g className="forge-globe-longitudes" fill="none" stroke="currentColor" strokeOpacity=".65">
                {[12,28,45,60,69].map(rx=><ellipse key={rx} cx="90" cy="90" rx={rx} ry="69"/>)}
              </g>
              <g className="forge-globe-land" fill="currentColor" opacity=".64">
                {[0,140].map(x=><g key={x} transform={`translate(${x} 0)`}>
                  <path d="M6 53l13-9 16 5 12-7 14 10 10 13-13 8-8 16-16-9-5-15-14 3-8-9zm47 42 16 5 9 15-9 17-8 22-8-10-7-25zM89 54l17-11 18 6 10 12-3 13-19 2-8 14-13-9-9-14zm10 39 20-5 11 13-5 16-14 21-12-11-4-22zm29 26 12-4 14 12-4 12-22-6z"/>
                </g>)}
              </g>
            </g>
            <ellipse cx="90" cy="90" rx="86" ry="26" transform="rotate(-25 90 90)" fill="none" stroke="currentColor" strokeOpacity=".55"/>
          </svg>
        </div>
        <div className="forge-hero-monitor forge-hero-monitor-secondary" aria-hidden="true"><div className="forge-hero-scanline"/><svg viewBox="0 0 100 30"><path d="M0 24L12 17 22 20 33 9 43 13 55 6 66 15 79 8 90 12 100 4" stroke="currentColor" fill="none" strokeWidth="1.2"/></svg></div>
        <div className="forge-hero-monitor" aria-hidden="true"><div className="forge-hero-monitor-track">{[8,15,10,22,17,29,20,32,24,36,28,40,26,34].map((h,i)=><i key={i} style={{height:h}}/>)}</div></div>
      </div>
      <figcaption className="forge-hero-caption"><span>AI Sentinel · Illustrative animation, not live market data.</span><button type="button" aria-pressed={paused} onClick={()=>setPaused(v=>!v)}>{paused?'Resume motion':'Pause motion'}</button></figcaption>
    </figure>
  );
}
