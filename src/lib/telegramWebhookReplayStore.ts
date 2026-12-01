import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

/** Non-secret Telegram bot identifier; token rotation does not reset replay claims. */
export function telegramReplayBotId(token: string | undefined): string | null {
  if (!token) return null;
  return /^([1-9][0-9]{0,19}):[A-Za-z0-9_-]+$/.exec(token)?.[1] ?? null;
}

/** Durable at-most-once claims on a single persistent SQLite volume.
 * Multiple independent replicas require a shared authoritative store.
 * Never stores token, chat ID, message contents or credentials.
 */
export class TelegramWebhookReplayStore {
  private readonly db: DatabaseSync;
  constructor(file: string) {
    if (file !== ':memory:') fs.mkdirSync(path.dirname(file), { recursive: true, mode: 0o700 });
    this.db = new DatabaseSync(file);
    try {
      this.db.exec('PRAGMA busy_timeout=3000; PRAGMA synchronous=FULL; CREATE TABLE IF NOT EXISTS telegram_webhook_claims (bot_id TEXT NOT NULL, update_id INTEGER NOT NULL, PRIMARY KEY (bot_id, update_id));');
    } catch (error) {
      this.db.close();
      throw error;
    }
  }
  claimOnce(botId: string, updateId: number): boolean {
    if (!/^[1-9][0-9]{0,19}$/.test(botId) || !Number.isSafeInteger(updateId) || updateId <= 0) {
      throw new Error('Invalid Telegram replay identity');
    }
    // One atomic unique-key insert, including across connections sharing this database.
    const result = this.db.prepare('INSERT INTO telegram_webhook_claims (bot_id, update_id) VALUES (?, ?) ON CONFLICT(bot_id, update_id) DO NOTHING').run(botId, updateId);
    return Number(result.changes) === 1;
  }
  close(): void { this.db.close(); }
}
