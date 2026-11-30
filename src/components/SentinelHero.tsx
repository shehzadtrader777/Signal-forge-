import { useState } from 'react';
import { FORGE_BRAND_PATHS } from './ForgeBrandMark';

/** Decorative local artwork, never an actual signal or performance result. */
export function SentinelHero() {
  const [failed,setFailed] = useState(false);
  if(failed) return null;
  return (
    <figure className="forge-sentinel" data-testid="sentinel-hero">
      <div className="forge-sentinel-frame">
        <img src="/signal-forge-sentinel.webp" alt="Illustration of a metallic AI sentinel with a laptop and holographic market charts" decoding="async" onError={()=>setFailed(true)} />
        {/* The supplied artwork has older F symbols baked into the image.
            An aligned vector inlay covers those regions and reuses the exact header geometry. */}
        <svg aria-hidden="true" focusable="false" data-testid="sentinel-brand-inlays"
          viewBox="24 24 1064 624" preserveAspectRatio="none"
          style={{position:'absolute',inset:0,width:'100%',height:'100%',pointerEvents:'none'}}>
          <defs>
            <linearGradient id="sentinel-lid-inlay" x1="0" y1="0" x2="1" y2="1">
              <stop stopColor="#302923"/><stop offset="1" stopColor="#211e1c"/>
            </linearGradient>
            <linearGradient id="sentinel-chest-inlay" x1="0" y1="0" x2="1" y2="1">
              <stop stopColor="#49331e"/><stop offset="1" stopColor="#211d19"/>
            </linearGradient>
          </defs>
          <path d="M664 354 L864 349 L825 481 L627 487 Z" fill="url(#sentinel-lid-inlay)"/>
          <g data-testid="sentinel-laptop-brand" transform="translate(751 374) matrix(.91 -.04 -.24 .91 0 0) scale(.48)">
            <path fill="#f3e7d6" fillRule="evenodd" d={FORGE_BRAND_PATHS.outer}/>
            <path fill="#d4a76c" d={FORGE_BRAND_PATHS.core}/>
          </g>
          <text x="753" y="458" fill="#f0e5d6" fontSize="17" fontWeight="700" textAnchor="middle" transform="rotate(-2 753 458)">SIGNAL <tspan fill="#d4a76c">FORGE</tspan></text>
          <path d="M309 305 L417 312 L399 348 L369 380 L345 365 Z" fill="url(#sentinel-chest-inlay)"/>
          <g data-testid="sentinel-chest-brand" transform="translate(332 315) matrix(1 .05 -.12 .9 0 0) scale(.49)">
            <path fill="#f3e7d6" fillRule="evenodd" d={FORGE_BRAND_PATHS.outer}/>
            <path fill="#d4a76c" d={FORGE_BRAND_PATHS.core}/>
          </g>
        </svg>
        <div className="forge-sentinel-light" aria-hidden="true" />
      </div>
      <figcaption>AI Sentinel · Concept artwork, not live market data or actual returns.</figcaption>
    </figure>
  );
}
