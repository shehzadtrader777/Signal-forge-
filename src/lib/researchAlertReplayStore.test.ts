import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {ResearchAlertReplayStore} from './researchAlertReplayStore';

test('replay claim survives store reopening and rejects expired claims',()=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'forge-replay-'));
  const file=path.join(dir,'replay.sqlite');
  const id='fixture_event_000001';
  const now=1800000000000;
  try {
    const a=new ResearchAlertReplayStore(file);
    try { assert.equal(a.claimOnce(id,now+1000,now),true); } finally {a.close();}
    const b=new ResearchAlertReplayStore(file);
    try {
      assert.equal(b.claimOnce(id,now+1000,now),false);
      assert.equal(b.claimOnce(id,now-1,now),false);
      assert.equal(b.claimOnce(id,now+2000,now+1001),true);
    } finally {b.close();}
  } finally {fs.rmSync(dir,{recursive:true,force:true});}
});
test('server keeps signed alerts opt-in and restricts legacy webhook and manual grants',()=>{
  const s=fs.readFileSync('server.ts','utf8');
  assert.ok(s.includes("process.env.FORGE_RESEARCH_ALERT_ENABLED !== 'true'"));
  assert.ok(s.includes("app.post('/api/tradingview/webhook', requireOperatorAuth, requireMasterControlOwner"));
  assert.ok(s.includes("app.post('/api/subscription/activate', requireOperatorAuth, requireMasterControlOwner"));
  assert.ok(s.includes('return res.status(202).json(result)'));
});
