// tests/smoke.mjs — headless playthrough of Willowmere Garden v2.
// Serves game/ locally, loads it in Chromium, plays, flips every screen,
// and fails on any JS error. Run: node tests/smoke.mjs
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const GAME_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../game');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css' };

const server = http.createServer((req, res) => {
  const url = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  const file = path.join(GAME_DIR, url === '/' ? 'index.html' : url);
  if (!file.startsWith(GAME_DIR)) {
    res.writeHead(403);
    res.end();
    return;
  }
  fs.readFile(file, (err, data) => {
    if (err) {
      res.writeHead(404);
      res.end('not found');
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

const screen = () => page.evaluate(() => window.__garden.ui.screen);
const day = () => page.evaluate(() => window.__garden.state.day);

await page.goto(`http://127.0.0.1:${port}/index.html`);
await page.waitForFunction(() => window.__garden !== undefined, null, { timeout: 10000 });
console.log('boot ok, screen =', await screen());
if ((await screen()) !== 'menu') throw new Error('expected menu screen');

// Start the game.
await page.mouse.click(640, 400);
if ((await screen()) !== 'play') throw new Error('expected play screen after click');
console.log('started, day =', await day());

// Plant lettuce in bed 0 (tool 1 = seed, default seed lettuce).
await page.keyboard.press('1');
await page.mouse.click(295, 170);
const planted = await page.evaluate(() => window.__garden.state.beds[0].crop?.id);
if (planted !== 'lettuce') throw new Error('bed 0 should hold lettuce, got ' + planted);
console.log('planted lettuce in bed 0');

// Water bed 0 (tool 2).
await page.keyboard.press('2');
await page.mouse.click(295, 170);
const watered = await page.evaluate(() => window.__garden.state.beds[0].w);
if (watered <= 50) throw new Error('bed 0 moisture should rise after watering, got ' + watered);
console.log('watered bed 0, moisture =', watered);

// End the day with Space.
await page.keyboard.press(' ');
if ((await day()) !== 2) throw new Error('expected day 2, got ' + await day());
console.log('ended day, now day 2');

// Almanac and back.
await page.keyboard.press('a');
if ((await screen()) !== 'almanac') throw new Error('expected almanac screen');
await page.mouse.click(640, 400);
if ((await screen()) !== 'play') throw new Error('expected play screen after almanac click');
console.log('almanac ok');

// Market and back.
await page.keyboard.press('m');
if ((await screen()) !== 'market') throw new Error('expected market screen');
await page.keyboard.press('Escape');
if ((await screen()) !== 'play') throw new Error('expected play screen after market Escape');
console.log('market ok');

// Festival screen via scenario, then restart with R.
await page.evaluate(() => window.__garden.setScenario('festival'));
if ((await screen()) !== 'festival') throw new Error('expected festival screen');
await page.keyboard.press('r');
if ((await screen()) !== 'play') throw new Error('expected play screen after restart');
if ((await day()) !== 1) throw new Error('expected day 1 after restart');
console.log('festival + restart ok');

await browser.close();
server.close();
if (errors.length) {
  console.error('SMOKE FAIL — JS errors:\n' + errors.join('\n'));
  process.exit(1);
}
console.log('SMOKE OK — zero JS errors');
