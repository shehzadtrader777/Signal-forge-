import type { BackendExecutionPipelineSnapshot } from './executionPipeline';

type Candidate = BackendExecutionPipelineSnapshot['activeAwaitingSignals'][number];

/** Display projection only. Never mutates queues, ledger, execution or risk decisions.
 * Shared pipeline data is research/unverified, not personal or settled trading data.
 */
export function selectInZoneWorkspaceSignals(
  snapshot: BackendExecutionPipelineSnapshot | null,
  nowMs: number,
  limit = 12,
): Candidate[] {
  if (!snapshot?.ok || !Array.isArray(snapshot.activeAwaitingSignals)) return [];
  const generated = Date.parse(snapshot.generatedAt);
  if (!Number.isFinite(generated) || !Number.isFinite(nowMs) || nowMs < generated || nowMs - generated > 60_000) return [];
  const ranked = snapshot.activeAwaitingSignals.filter(item => {
    const e = item.evaluation;
    const z = item.entryZone;
    const age = Date.parse(item.createdAt);
    return !!e && !!z && e.signalId === item.signalId &&
      e.symbol === item.symbol && e.direction === item.direction &&
      e.state === 'IN_ENTRY_ZONE' && e.inEntryZone === true &&
      Number.isFinite(z.low) && Number.isFinite(z.high) && z.low > 0 && z.high >= z.low &&
      Number.isFinite(e.livePrice) && e.livePrice >= z.low && e.livePrice <= z.high &&
      Number.isFinite(item.confidence) && item.confidence >= 0 && item.confidence <= 100 &&
      Number.isFinite(age) && age <= nowMs;
  }).sort((a,b) => b.confidence - a.confidence || Date.parse(b.createdAt) - Date.parse(a.createdAt) || a.signalId.localeCompare(b.signalId));
  const seen = new Set<string>();
  return ranked.filter(item => {
    const key = item.symbol + ':' + item.direction + ':' + item.timeframe;
    if (seen.has(key)) return false;
    seen.add(key); return true;
  }).slice(0, Math.max(0, Math.min(12, Math.floor(limit))));
}
