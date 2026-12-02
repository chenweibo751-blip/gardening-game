// tests/shots.mjs — captures the 4 submission screenshots at exactly
// 1280x800 JPEG. Run: node tests/shots.mjs
// The canvas has no border and no page-level hint div (all hints are
// in-canvas), so the element screenshot should come out exactly 1280x800;
// the script verifies the size with `file` afterwards and fails loudly
// if any shot is off.
// Output: screenshots/1-cover.jpg, 2-almanac.jpg, 3-market.jpg, 4-end.jpg
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const GAME_DIR = path.join(ROOT, 'game');
const SHOTS_DIR = path.join(ROOT, 'screenshots');
fs.mkdirSync(SHOTS_DIR, { recursive: true });
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json' };

const server = http.createServer((req, res) => {
  const url = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  const file = path.join(GAME_DIR, url === '/' ? 'index.html' : url);
  fs.readFile(file, (err, data) => {
    if (err) {
      res.writeHead(404);
      res.end();
      return;
    }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream' });
    res.end(data);
  });
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const port = server.address().port;

const errors = [];
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
page.on('console', (m) => {
  if (m.type() === 'error') errors.push('console.error: ' + m.text());
});

await page.goto(`http://127.0.0.1:${port}/index.html`);
await page.waitForFunction(() => window.__garden !== undefined, null, { timeout: 10000 });
const canvas = await page.$('#game');
const snap = (name) => canvas.screenshot({ path: path.join(SHOTS_DIR, name), type: 'jpeg', quality: 88 });

// ---- 1-cover: summer garden, beds at several stages, watering can in hand ----
await page.evaluate(() => {
  window.__garden.setScenario('cover');
  window.__garden.ui.tool = 'water';
});
await page.mouse.move(500, 300);
await new Promise((r) => setTimeout(r, 400));
await snap('1-cover.jpg');

// ---- 2-almanac: full-screen Soil Report + Seed Codex ----
await page.evaluate(() => window.__garden.setScenario('almanac'));
await new Promise((r) => setTimeout(r, 300));
await snap('2-almanac.jpg');

// ---- 3-market: harvest, preserves, seed shop, festival goals ----
await page.evaluate(() => window.__garden.setScenario('market'));
await new Promise((r) => setTimeout(r, 300));
await snap('3-market.jpg');

// ---- 4-end: Harvest Festival score breakdown ----
await page.evaluate(() => window.__garden.setScenario('festival'));
await new Promise((r) => setTimeout(r, 300));
await snap('4-end.jpg');

await browser.close();
server.close();
if (errors.length) {
  console.error('SHOTS FAIL — JS errors:\n' + errors.join('\n'));
  process.exit(1);
}
for (const name of ['1-cover.jpg', '2-almanac.jpg', '3-market.jpg', '4-end.jpg']) {
  const info = execSync(`file ${path.join(SHOTS_DIR, name)}`, { encoding: 'utf8' }).trim();
  console.log(info);
  if (!info.includes('1280x800')) {
    console.error(`SHOTS FAIL — ${name} is not 1280x800`);
    process.exit(1);
  }
}
console.log('SHOTS OK — 4 shots, exact 1280x800, zero JS errors');
