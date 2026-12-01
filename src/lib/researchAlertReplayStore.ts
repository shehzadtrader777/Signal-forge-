import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

/** Single persistent-volume SQLite replay claim; no alert payloads or secrets stored.
 * Multi-instance deployments require one shared authoritative replay store instead.
 */
export class ResearchAlertReplayStore {
  private readonly db: DatabaseSync;
  constructor(file: string) {
    if (file !== ':memory:') fs.mkdirSync(path.dirname(file), {recursive:true,mode:0o700});
    this.db = new DatabaseSync(file);
    this.db.exec('PRAGMA busy_timeout=3000; CREATE TABLE IF NOT EXISTS replay_claims (event_id TEXT PRIMARY KEY, expires_at INTEGER NOT NULL);');
  }
  claimOnce(id: string, expiry: number, now: number): boolean {
    if (!/^[A-Za-z0-9_-]{16,96}$/.test(id) || !Number.isSafeInteger(now) || !Number.isSafeInteger(expiry) || expiry <= now || expiry-now > 300001) return false;
    this.db.exec('BEGIN IMMEDIATE');
    try {
      this.db.prepare('DELETE FROM replay_claims WHERE expires_at <= ?').run(now);
      const result = this.db.prepare('INSERT OR IGNORE INTO replay_claims(event_id,expires_at) VALUES (?,?)').run(id,expiry);
      this.db.exec('COMMIT');
      return Number(result.changes) === 1;
    } catch (error) {
      this.db.exec('ROLLBACK');
      throw error;
    }
  }
  close(): void { this.db.close(); }
}
