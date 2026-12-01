import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path: string) => readFileSync(path, 'utf8');

test('pricing remains a public preview, with explicit browsing and shared themes', () => {
  const source = read('src/pages/PlansPreview.tsx');
  const appearance = read('src/context/ForgeAppearance.tsx');
  const landing = read('src/pages/PremiumLanding.tsx');
  const app = read('src/App.tsx');
  assert.match(appearance, /signal-forge-public-theme/);
  assert.match(appearance, /localStorage\.getItem\(KEY\)/);
  assert.match(appearance, /localStorage\.setItem\(KEY,next\)/);
  assert.match(source, /useForgeAppearance\(\)/);
  assert.match(landing, /useForgeAppearance\(\)/);
  assert.match(app, /<ForgeAppearanceProvider><AppShell \/><\/ForgeAppearanceProvider>/);
  assert.match(app, /data-forge-theme=\{theme\}/);
  assert.doesNotMatch(appearance, /apiFetch\(|fetch\(|firebase/i);
  assert.match(source, /aria-label="Previous plan"/);
  assert.match(source, /aria-label="Next plan"/);
  assert.match(source, /prefers-reduced-motion/);
  assert.match(source, /Pricing pending/);
  assert.match(source, /Nothing here initiates a purchase/);
  assert.doesNotMatch(source, /apiFetch\(|fetch\(/);
});

test('sidebar offers explicit sandbox/live controls and preserves security modal', () => {
  const source = read('src/components/SideMenuDrawer.tsx');
  assert.match(source, /data-testid="exclusive-demo-toggle-btn"/);
  assert.match(source, /data-testid="exclusive-live-toggle-btn"/);
  assert.match(source, /switchExecutionMode\('TESTNET'\)/);
  assert.match(source, /<LiveSwitchSecurityModal/);
  assert.doesNotMatch(source, /switchExecutionMode\('LIVE'\)/);
  assert.match(source, /does not close existing exchange positions/);
});
