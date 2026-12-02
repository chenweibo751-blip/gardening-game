// tests/shots.mjs — Playwright smoke + screenshots for Willowmere Garden v3.
// Serves game/ over a local static server, drives the menu -> play ->
// almanac -> market -> festival flow, captures 4 screenshots at exactly
// 1280x800 and verifies their real dimensions with `file`.
// Run: node tests/shots.mjs
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { join, dirname, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const GAME = join(ROOT, 'game');
const SHOTS = join(ROOT, 'screenshots');

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png' };

const server = createServer((req, res) => {
  const p = join(GAME, decodeURIComponent(req.url.split('?')[0]).replace(/^\/+/, '') || 'index.html');
  if (!existsSync(p) || !p.startsWith(GAME)) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': MIME[extname(p)] || 'application/octet-stream' });
  res.end(readFileSync(p));
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const port = server.address().port;

const errors = [];
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });

await page.goto(`http://127.0.0.1:${port}/index.html`);
await page.waitForTimeout(800);
// Plant sprite sheets must be loaded before the cover shot, or beds fall
// back to the vector painter.
await page.waitForFunction(() => window.__plantSheetsReady === true, null, { timeout: 15000 });

// 1. Cover: golden-hour garden, beds at all stages.
await page.evaluate(() => window.__garden.plantDemo());
await page.waitForTimeout(600);
await page.screenshot({ path: join(SHOTS, '1-cover.jpg') });

// Smoke: click a bed to water it, end the day, open almanac + market.
await page.mouse.click(300, 170);
await page.keyboard.press('2');
await page.mouse.click(300, 170);
await page.keyboard.press(' ');
await page.waitForTimeout(400);
await page.keyboard.press('a');
await page.waitForTimeout(400);

// 2. Almanac: full soil report + seed codex.
await page.screenshot({ path: join(SHOTS, '2-almanac.jpg') });
await page.keyboard.press('Escape');
await page.keyboard.press('m');
await page.waitForTimeout(400);

// 3. Market: harvest, preserves, shop, festival goals.
await page.screenshot({ path: join(SHOTS, '3-market.jpg') });
await page.keyboard.press('Escape');

// 4. Festival: end-of-year score breakdown at dusk.
await page.evaluate(() => window.__garden.plantEndgame());
await page.waitForTimeout(600);
await page.screenshot({ path: join(SHOTS, '4-end.jpg') });

await browser.close();
server.close();

if (errors.length) {
  console.error('SMOKE ERRORS:\n' + errors.join('\n'));
  process.exit(1);
}
console.log('smoke: 0 JS errors');

// Verify real dimensions with `file`.
let bad = false;
for (const f of ['1-cover.jpg', '2-almanac.jpg', '3-market.jpg', '4-end.jpg']) {
  const out = execSync(`file ${join(SHOTS, f)}`, { encoding: 'utf8' }).trim();
  const ok = out.includes('1280x800');
  console.log((ok ? 'ok   ' : 'FAIL ') + out);
  if (!ok) bad = true;
}
if (bad) process.exit(1);
console.log('SHOTS OK: 4 screenshots, all exactly 1280x800');
