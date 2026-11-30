import { DatabaseSync } from 'node:sqlite';

const SAFE_ID = /^[A-Za-z0-9_.:-]{1,128}$/;
const VENUES = new Set(['BINANCE', 'BYBIT']);
const validId = value => typeof value === 'string' && SAFE_ID.test(value);

/**
 * Offline, server-only read adapter for a provisioned TESTNET settlement store.
 * No schema creation, writes, order routing, or HTTP registration.
 * Caller identity must come from verified server authentication; registry binding
 * must come from a trusted server lookup, never from request parameters.
 * The opaque registry ID must be explicitly mapped to the ledger account reference.
 */
export class ScopedSettlementReadServer {
  #db;
  #lookup;
  constructor(dbPath, lookupVerifiedBinding) {
    if (typeof lookupVerifiedBinding !== 'function') throw new Error('TRUSTED_ACCOUNT_BINDING_REQUIRED');
    if (typeof dbPath !== 'string' || !dbPath || dbPath === ':memory:') throw new Error('PROVISIONED_LEDGER_REQUIRED');
    this.#lookup = lookupVerifiedBinding;
    this.#db = new DatabaseSync(dbPath, { readOnly: true });
    try {
      this.#db.exec('PRAGMA query_only=ON; PRAGMA busy_timeout=3000;');
      const legacy = this.#db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name IN ('settlement_accounts','financial_settlements')").get();
      if (legacy) throw new Error('UNSCOPED_LEDGER_MIGRATION_REQUIRED');
      this.#db.prepare('SELECT environment,venue,account_ref,owner_uid FROM settlement_accounts_v2 LIMIT 0').all();
      this.#db.prepare('SELECT settlement_id,amount_micro_usd,settled_at_ms,environment,venue,account_ref,owner_uid FROM financial_settlements_v2 LIMIT 0').all();
    } catch (error) { this.#db.close(); throw error; }
  }

  /** Synchronous lookup and SQL transaction; no await between authorization and read. */
  readPage(principal, selection, { limit = 50, before = null } = {}) {
    if (!principal || principal.emailVerified !== true || !validId(principal.uid)) throw new Error('VERIFIED_ACCOUNT_REQUIRED');
    if (!selection || selection.mode !== 'DEMO' || !VENUES.has(selection.exchange) || !validId(selection.accountId)) {
      throw new Error('SETTLEMENT_ACCOUNT_UNAVAILABLE');
    }
    if (!Number.isSafeInteger(limit) || limit < 1 || limit > 100) throw new Error('INVALID_PAGE_LIMIT');
    if (before !== null && (!before || !validId(before.settlementId) || !Number.isSafeInteger(before.settledAtMs) ||
        before.settledAtMs <= 0 || before.settledAtMs > Date.now() + 60000)) throw new Error('INVALID_PAGE_CURSOR');
    const uid = principal.uid;
    const venue = selection.exchange;
    const binding = this.#lookup(uid, venue, selection.accountId);
    if (!binding || binding.id !== selection.accountId || binding.ownerUid !== uid || binding.exchange !== venue ||
        binding.environment !== 'DEMO' || binding.credentialEnvironment !== 'DEMO' ||
        binding.enabled !== true || binding.sandboxVerified !== true || binding.withdrawalPermission !== false ||
        !validId(binding.ledgerAccountRef)) throw new Error('SETTLEMENT_ACCOUNT_UNAVAILABLE');

    const account = binding.ledgerAccountRef;
    this.#db.exec('BEGIN');
    try {
      const owner = this.#db.prepare("SELECT owner_uid FROM settlement_accounts_v2 WHERE environment='TESTNET' AND venue=? AND account_ref=?").get(venue, account);
      if (!owner || owner.owner_uid !== uid) throw new Error('SETTLEMENT_ACCOUNT_UNAVAILABLE');
      const totals = this.#db.prepare("SELECT amount_micro_usd FROM financial_settlements_v2 WHERE environment='TESTNET' AND venue=? AND account_ref=? AND owner_uid=?");
      totals.setReadBigInts(true);
      let sum = 0n, count = 0;
      for (const row of totals.iterate(venue, account, uid)) {
        sum += row.amount_micro_usd;
        if (!Number.isSafeInteger(++count)) throw new Error('SETTLEMENT_COUNT_OVERFLOW');
      }
      // Missing evidence is not a verified zero balance.
      if (!count) throw new Error('SETTLEMENT_ACCOUNT_UNAVAILABLE');
      const query = this.#db.prepare("SELECT settlement_id,amount_micro_usd,settled_at_ms FROM financial_settlements_v2 WHERE environment='TESTNET' AND venue=? AND account_ref=? AND owner_uid=?" +
        (before === null ? '' : ' AND (settled_at_ms<? OR (settled_at_ms=? AND settlement_id<?))') +
        ' ORDER BY settled_at_ms DESC,settlement_id DESC LIMIT ?');
      query.setReadBigInts(true);
      const args = before === null ? [venue, account, uid, limit + 1] : [venue, account, uid, before.settledAtMs, before.settledAtMs, before.settlementId, limit + 1];
      const rows = query.all(...args);
      const records = rows.slice(0,limit).map(row => ({
        settlementId: row.settlement_id, realizedPnlMicroUsd: row.amount_micro_usd.toString(), settledAtMs: Number(row.settled_at_ms),
      }));
      const last = records.at(-1);
      this.#db.exec('COMMIT');
      return {
        accountId: selection.accountId, exchange: venue, environment: 'TESTNET', currency: 'USD',
        provenance: 'VERIFIED_EXCHANGE_SETTLEMENT', settlementCount: count, realizedPnlMicroUsd: sum.toString(),
        records, nextCursor: rows.length > limit && last ? {settledAtMs:last.settledAtMs,settlementId:last.settlementId} : null,
        executionAllowed: false,
      };
    } catch (error) { this.#db.exec('ROLLBACK'); throw error; }
  }
  close() { this.#db.close(); }
}
