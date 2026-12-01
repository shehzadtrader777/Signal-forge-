import { FinancialSettlementLedger } from './financialSettlementLedgerServer.mjs';

const validId = value => typeof value === 'string' && /^[A-Za-z0-9_.:-]{1,128}$/.test(value);
const venues = new Set(['BINANCE','BYBIT']);

/**
 * Offline server-only integration boundary. The injected provider verifier must
 * independently fetch authenticated TESTNET settlement evidence using a scoped
 * credential vault, establish account identity and exact USD unit, and never
 * echo browser-submitted amounts. No default transport or HTTP route exists.
 */
export class ScopedSettlementIngestServer {
  #ledger;
  constructor(dbPath, lookupVerifiedBinding, verifyProviderSettlement) {
    if (typeof lookupVerifiedBinding !== 'function' || typeof verifyProviderSettlement !== 'function') {
      throw new Error('TRUSTED_SETTLEMENT_DEPENDENCIES_REQUIRED');
    }
    const requireBinding = scope => {
      const b = lookupVerifiedBinding(scope.uid,scope.venue,scope.accountId);
      if (!b || b.id !== scope.accountId || b.ownerUid !== scope.uid || b.exchange !== scope.venue ||
          b.environment !== 'DEMO' || b.credentialEnvironment !== 'DEMO' || b.enabled !== true ||
          b.sandboxVerified !== true || b.withdrawalPermission !== false || !validId(b.ledgerAccountRef)) {
        throw new Error('SETTLEMENT_ACCOUNT_UNAVAILABLE');
      }
      return b.ledgerAccountRef;
    };
    this.#ledger = new FinancialSettlementLedger(dbPath, async scope => {
      const accountRef = requireBinding(scope);
      const evidence = await verifyProviderSettlement(Object.freeze({
        uid:scope.uid, venue:scope.venue, accountId:scope.accountId, accountRef,
        environment:'TESTNET', settlementId:scope.settlementId,
      }));
      // Revoked or changed bindings must not be accepted after an async fetch.
      if (requireBinding(scope) !== accountRef) throw new Error('SETTLEMENT_ACCOUNT_UNAVAILABLE');
      if (!evidence || evidence.uid !== scope.uid || evidence.venue !== scope.venue ||
          evidence.accountRef !== accountRef || evidence.settlementId !== scope.settlementId ||
          evidence.environment !== 'TESTNET' || evidence.provenance !== 'VERIFIED_EXCHANGE_SETTLEMENT' ||
          evidence.currency !== 'USD') throw new Error('SETTLEMENT_EVIDENCE_MISMATCH');
      // Copy only the ledger schema. No provider credentials or raw receipts persist.
      return {
        uid:scope.uid, venue:scope.venue, accountRef, settlementId:scope.settlementId,
        environment:'TESTNET', provenance:'VERIFIED_EXCHANGE_SETTLEMENT', currency:'USD',
        realizedPnlMicroUsd:evidence.realizedPnlMicroUsd, settledAtMs:evidence.settledAtMs,
      };
    });
  }
  async ingestReference(principal, selection, settlementId) {
    if (!principal || principal.emailVerified !== true || !validId(principal.uid)) throw new Error('VERIFIED_ACCOUNT_REQUIRED');
    if (!selection || selection.mode !== 'DEMO' || !venues.has(selection.exchange) || !validId(selection.accountId)) {
      throw new Error('SETTLEMENT_ACCOUNT_UNAVAILABLE');
    }
    if (!validId(settlementId)) throw new Error('INVALID_SETTLEMENT_ID');
    return this.#ledger.ingest(Object.freeze({
      uid:principal.uid, venue:selection.exchange, accountId:selection.accountId, settlementId,
    }));
  }
  close() { this.#ledger.close(); }
}
