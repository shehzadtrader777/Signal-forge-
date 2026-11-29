/**
 * Strategy promotion gate: clone/optimizer output must never authorize LIVE.
 * Research forecasts are hypotheses, not measured profitability.
 */
export type StrategyStage = 'RESEARCH' | 'PAPER_CANDIDATE' | 'VALIDATION_REQUIRED' | 'OWNER_REVIEW';
export interface StrategyEvidence {
  readonly strategyId: string;
  readonly sourceKind: 'SIMULATED_PRIOR' | 'HISTORICAL_BACKTEST' | 'PAPER_TRADES';
  readonly independentOutOfSample: boolean;
  readonly evidenceWindowDays: number;
  readonly closedTrades: number;
  readonly minClosedTradesRequired: number;
  readonly maxDrawdownPct: number;
  readonly maxDrawdownLimitPct: number;
  readonly observedProfitFactor: number;
  readonly netOfFees: boolean;
  readonly slippageIncluded: boolean;
  readonly leakageCheckPassed: boolean;
  readonly reproducibleSnapshot: boolean;
  readonly activeHardHalt: boolean;
  readonly securityIncidentUnresolved: boolean;
}

export interface StrategyPromotionDecision {
  readonly stage: StrategyStage;
  readonly eligibleForPaperEvaluation: boolean;
  readonly eligibleForOwnerReview: boolean;
  readonly liveTradingApproved: false;
  readonly reasons: readonly string[];
}
export function evaluateStrategyPromotion(e: StrategyEvidence): StrategyPromotionDecision {
  const reasons: string[] = [];
  if(e.sourceKind !== 'PAPER_TRADES' && e.sourceKind !== 'HISTORICAL_BACKTEST' && e.sourceKind !== 'SIMULATED_PRIOR') reasons.push('Unknown evidence source');
  if(typeof e.strategyId !== 'string' || !e.strategyId.trim()) reasons.push('Missing strategy identity');
  if(e.sourceKind === 'SIMULATED_PRIOR') reasons.push('Modeled optimizer projections are not observed trading performance');
  if(e.independentOutOfSample !== true) reasons.push('Independent out-of-sample validation missing');
  if(!Number.isFinite(e.evidenceWindowDays) || e.evidenceWindowDays < 30) reasons.push('Evidence window too short (minimum 30 days)');
  if(!Number.isSafeInteger(e.minClosedTradesRequired) || e.minClosedTradesRequired < 1 || !Number.isSafeInteger(e.closedTrades) || e.closedTrades < e.minClosedTradesRequired) reasons.push('Insufficient closed trades');
  if(!Number.isFinite(e.maxDrawdownLimitPct) || e.maxDrawdownLimitPct <= 0 || e.maxDrawdownLimitPct > 100 || !Number.isFinite(e.maxDrawdownPct) || e.maxDrawdownPct < 0 || e.maxDrawdownPct > e.maxDrawdownLimitPct) reasons.push('Drawdown failed risk gate');
  if(!Number.isFinite(e.observedProfitFactor) || e.observedProfitFactor <= 1) reasons.push('Observed profit factor not positive after friction');
  if(e.netOfFees !== true || e.slippageIncluded !== true) reasons.push('Fees or slippage not included');
  if(e.leakageCheckPassed !== true) reasons.push('Look-ahead/data leakage validation missing');
  if(e.reproducibleSnapshot !== true) reasons.push('Reproducible versioned strategy snapshot missing');
  if(e.activeHardHalt !== false || e.securityIncidentUnresolved !== false) reasons.push('Active safety hold blocks promotion');
  const good = reasons.length===0;
  return {
    stage:good?'OWNER_REVIEW':e.sourceKind === 'SIMULATED_PRIOR'?'RESEARCH':'VALIDATION_REQUIRED',
    eligibleForPaperEvaluation:e.activeHardHalt === false && e.securityIncidentUnresolved === false,
    eligibleForOwnerReview:good,liveTradingApproved:false,reasons,
  };
}

/** Historical candidate ranking only. Shrink small-sample returns toward zero; never authorize execution. */
export function scoreResearchCandidate(e: { readonly expectancyR: number; readonly netReturnPct: number; readonly maxDrawdownPct: number; readonly trades: number }): number {
  if (!Number.isSafeInteger(e.trades) || e.trades < 0 || !Number.isFinite(e.expectancyR) || !Number.isFinite(e.netReturnPct) || !Number.isFinite(e.maxDrawdownPct) || e.maxDrawdownPct < 0) return -1_000_000;
  if (e.trades === 0) return -100;
  const confidence = e.trades / (e.trades + 20);
  const clamp = (n: number, limit: number) => Math.max(-limit, Math.min(limit,n));
  // Risk losses are not discounted when sample size is low.
  return Math.round((confidence * (clamp(e.expectancyR,10)*10 + clamp(e.netReturnPct,100)*0.25) - e.maxDrawdownPct*0.5 - (1-confidence)*2)*10000)/10000;
}
