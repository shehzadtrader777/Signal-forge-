import type { SupportedExchangeId } from './platformArchitecture';
import type { TradingMode } from './tradingModes';

/** Staging-only account selection preflight. No keys or exchange requests.
 * Principal and account records must come from trusted server authentication/storage,
 * never from request body. Live is unconditionally locked in this review module.
 */
export interface ScopedExchangeAccount {
  readonly id: string;
  readonly ownerUid: string;
  readonly exchange: SupportedExchangeId;
  readonly environment: 'DEMO' | 'LIVE';
  readonly credentialEnvironment: 'DEMO' | 'LIVE';
  readonly enabled: boolean;
  readonly sandboxVerified: boolean;
  readonly withdrawalPermission: boolean;
}
export type AccountSelection =
  | { readonly ok: true; readonly mode: 'PAPER'; readonly accountId: null }
  | { readonly ok: true; readonly mode: 'DEMO'; readonly accountId: string; readonly exchange: SupportedExchangeId }
  | { readonly ok: false; readonly reason: string };

export function preflightAccountSelection(
  principalUid: string, mode: TradingMode, exchange: SupportedExchangeId | null,
  accountId: string | null, accounts: readonly ScopedExchangeAccount[]
): AccountSelection {
  const deny = (reason: string): AccountSelection => ({ok:false,reason});
  if (typeof principalUid !== 'string' || !principalUid.trim()) return deny('AUTH_REQUIRED');
  if (mode === 'LIVE') return deny('LIVE_RELEASE_LOCKED');
  if (mode === 'PAPER') return exchange === null && accountId === null ? {ok:true,mode:'PAPER',accountId:null} : deny('PAPER_CANNOT_USE_EXCHANGE');
  if (mode !== 'DEMO' || !exchange || !['BINANCE','BYBIT','OKX','KRAKEN'].includes(exchange) || typeof accountId !== 'string' || !accountId.trim()) return deny('INVALID_SELECTION');
  const matches = accounts.filter(a => a.id === accountId);
  if (matches.length !== 1) return deny('ACCOUNT_UNAVAILABLE');
  const a = matches[0];
  if (a.ownerUid !== principalUid || a.exchange !== exchange || a.environment !== 'DEMO' || a.credentialEnvironment !== 'DEMO' || a.enabled !== true || a.sandboxVerified !== true || a.withdrawalPermission !== false) return deny('ACCOUNT_UNAVAILABLE');
  return {ok:true,mode:'DEMO',accountId:a.id,exchange:a.exchange};
}
