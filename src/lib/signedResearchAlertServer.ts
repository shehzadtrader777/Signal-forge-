import { createHmac, timingSafeEqual } from 'node:crypto';

/** Server-side verifier for a future Forge-native signed alert source.
 * This is not a public route, third-party provider integration, or order authorization.
 * Store the signing secret server-side and use an atomic durable replay claim.
 */
export interface SignedAlertInput {
  readonly rawBody: Uint8Array;
  readonly timestampMs: string;
  readonly eventId: string;
  readonly signatureHex: string;
}
export interface SignedAlertDependencies {
  readonly secret: Uint8Array;
  readonly nowMs: number;
  readonly claimOnce: (eventId: string, expiresAtMs: number) => Promise<boolean>;
}
export type SignedAlertResult =
  | { readonly ok: true; readonly event: { readonly symbol: string; readonly kind: 'PRICE_ALERT' | 'RESEARCH_ALERT' }; readonly executionAllowed: false }
  | { readonly ok: false; readonly reason: 'INVALID' | 'STALE' | 'REPLAY_OR_UNAVAILABLE'; readonly executionAllowed: false };
const WINDOW_MS = 300_000;
const MAX_BODY = 16_384;
export async function verifySignedResearchAlert(input: SignedAlertInput, deps: SignedAlertDependencies): Promise<SignedAlertResult> {
  const deny = (reason: 'INVALID' | 'STALE' | 'REPLAY_OR_UNAVAILABLE'): SignedAlertResult => ({ok:false,reason,executionAllowed:false});
  if (!(input.rawBody instanceof Uint8Array) || input.rawBody.byteLength === 0 || input.rawBody.byteLength > MAX_BODY ||
      !(deps.secret instanceof Uint8Array) || deps.secret.byteLength < 32 ||
      !Number.isSafeInteger(deps.nowMs) || deps.nowMs <= 0 ||
      typeof input.timestampMs !== 'string' || !/^\d{13}$/.test(input.timestampMs) ||
      typeof input.eventId !== 'string' || !/^[A-Za-z0-9_-]{16,96}$/.test(input.eventId) ||
      typeof input.signatureHex !== 'string' || !/^[a-fA-F0-9]{64}$/.test(input.signatureHex)) return deny('INVALID');
  const timestamp=Number(input.timestampMs);
  if (timestamp > deps.nowMs || deps.nowMs-timestamp > WINDOW_MS) return deny('STALE');
  const expected=createHmac('sha256',deps.secret).update(input.timestampMs+'.'+input.eventId+'.').update(input.rawBody).digest();
  if (!timingSafeEqual(expected,Buffer.from(input.signatureHex,'hex'))) return deny('INVALID');
  let body: unknown;
  try { body=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(input.rawBody)); } catch { return deny('INVALID'); }
  if (!body || typeof body !== 'object' || Array.isArray(body)) return deny('INVALID');
  const row=body as Record<string,unknown>;
  if (Object.keys(row).length !== 2 || typeof row.symbol !== 'string' || !/^[A-Z0-9]{2,20}$/.test(row.symbol) ||
      (row.kind !== 'PRICE_ALERT' && row.kind !== 'RESEARCH_ALERT')) return deny('INVALID');
  try {
    if (await deps.claimOnce(input.eventId,timestamp+WINDOW_MS+1) !== true) return deny('REPLAY_OR_UNAVAILABLE');
  } catch { return deny('REPLAY_OR_UNAVAILABLE'); }
  return {ok:true,event:{symbol:row.symbol,kind:row.kind},executionAllowed:false};
}
