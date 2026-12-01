import { useState } from 'react';

/** Decorative local artwork, never an actual signal or performance result. */
export function SentinelHero() {
  const [failed,setFailed] = useState(false);
  if(failed) return null;
  return (
    <figure className="forge-sentinel" data-testid="sentinel-hero">
      <div className="forge-sentinel-frame">
        <img src="/Neon%20Signal%20Forge%20Trading%20Robot.png" alt="Illustration of a metallic AI sentinel with a laptop and holographic market charts" decoding="async" onError={()=>setFailed(true)} />
        <div className="forge-sentinel-light" aria-hidden="true" />
      </div>
      <figcaption>AI Sentinel · Concept artwork, not live market data or actual returns.</figcaption>
    </figure>
  );
}
