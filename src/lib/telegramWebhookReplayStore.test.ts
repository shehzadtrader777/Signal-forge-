import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { TelegramWebhookReplayStore, telegramReplayBotId } from './telegramWebhookReplayStore';

test('Telegram replay claim survives restart, rotation and independent connections', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'forge-telegram-replay-'));
  const file = path.join(dir, 'claims.sqlite');
  try {
    const a = new TelegramWebhookReplayStore(file);
    try {
      const b = new TelegramWebhookReplayStore(file);
      try {
        assert.equal(a.claimOnce('12345', 42), true);
        assert.equal(b.claimOnce('12345', 42), false);
        assert.equal(b.claimOnce('12345', 41), true);
        assert.equal(b.claimOnce('54321', 42), true);
      } finally { b.close(); }
    } finally { a.close(); }
    const c = new TelegramWebhookReplayStore(file);
    try {
      assert.equal(c.claimOnce('12345', 42), false);
      assert.throws(() => c.claimOnce('invalid', 42));
      assert.throws(() => c.claimOnce('12345', 0));
      assert.throws(() => c.claimOnce('12345', 1.5));
      assert.throws(() => c.claimOnce('12345', Number.MAX_SAFE_INTEGER + 1));
      assert.equal(c.claimOnce('12345', 43), true);
    } finally { c.close(); }
    assert.equal(telegramReplayBotId('12345:fixture_one'), telegramReplayBotId('12345:fixture_two'));
    assert.equal(telegramReplayBotId('invalid'), null);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test('Telegram replay storage cannot open a directory as a database', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'forge-telegram-unavailable-'));
  try { assert.throws(() => new TelegramWebhookReplayStore(dir)); }
  finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test('webhook authenticates and authorizes before claiming, and claims before audit dispatch', () => {
  const source = fs.readFileSync('server.ts', 'utf8');
  const start = source.indexOf("app.post('/api/telegram/webhook',");
  assert.ok(start >= 0);
  const route = source.slice(start, source.indexOf('// Autonomous Backend Monitoring', start));
  const auth = route.indexOf('timingSafeEqualStr(providedSecret,expectedSecret)');
  const owner = route.indexOf('isConfiguredDeveloperChat(');
  const claim = route.indexOf('telegramWebhookReplay.claimOnce(');
  const dispatch = route.indexOf('await dispatchDeveloperSystemAudit(');
  assert.ok(auth >= 0 && owner > auth && claim > owner && dispatch > claim);
  assert.ok(route.includes("status(503).json({ok:false,code:'TELEGRAM_REPLAY_UNAVAILABLE'})"));
  assert.ok(!route.includes('seenTelegramUpdates'));
  assert.equal(telegramReplayBotId(undefined), null);
});
