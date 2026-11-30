/**
 * Public market expansion catalog. Presentation only; never use a roadmap
 * status as an authorization, entitlement, feed or execution switch.
 */
export const MARKET_ROADMAP = [
  { id:'CRYPTO', phase:'01', title:'Cryptocurrency', status:'Current focus', release:'IN_DEVELOPMENT', scope:'Research & signals',
    description:'Crypto spot and derivatives research, smart charts, strategy signals and paper/demo workflows.',
    details:'Verified sources · Strategy filters · Trade ID evidence', signalsOnly:false, liveExecutionAllowed:false },
  { id:'FOREX', phase:'02', title:'Forex', status:'Planned', release:'NOT_RELEASED', scope:'Signals & research only',
    description:'Currency-pair analysis with separate market sessions, pip conventions and economic-event context.',
    details:'Dedicated data validation · Session-aware signals', signalsOnly:true, liveExecutionAllowed:false },
  { id:'OPTIONS_BINARY', phase:'03', title:'Options & Binary Options', status:'Planned · restricted', release:'NOT_RELEASED', scope:'Research & signals only',
    description:'Separate contract and expiry research, subject to product, provider and jurisdictional review. Binary options carry a risk of losing the full stake.',
    details:'Independent contract data · Expiry and risk disclosures', signalsOnly:true, liveExecutionAllowed:false },
] as const;
export type MarketRoadmapId = typeof MARKET_ROADMAP[number]['id'];
