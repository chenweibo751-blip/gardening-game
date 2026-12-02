// tests/grader-sim.mjs — simulates the make.fun grader for main.ts.
// Grader conditions: read-only repo copy, cwd is an empty dir the runner
// cannot write to, process runs as uid 65534, output dir is owned by the
// runner but its PARENT is not (so deleting the output dir itself must
// fail). Runs main.ts twice and requires dossier.json byte-identical and
// the repo copy unmodified. Run: node tests/grader-sim.mjs (as root).
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync, execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SIM = '/tmp/gradersim-garden2';
const BOT = path.join(SIM, 'bot');
const OUT = path.join(SIM, 'output');
const CWD = path.join(SIM, 'empty-cwd');
const NODE = execSync('which node', { encoding: 'utf8' }).trim();

function sha(file) {
  return crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
}

function walk(dir, fn) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    fn(p);
    if (e.isDirectory()) walk(p, fn);
  }
}

function fail(msg) {
  console.error('GRADER-SIM FAIL: ' + msg);
  process.exit(1);
}

// ---- setup (as root) ----
fs.rmSync(SIM, { recursive: true, force: true });
fs.mkdirSync(BOT, { recursive: true });
fs.chmodSync(SIM, 0o755);
fs.chmodSync(BOT, 0o755);
for (const name of ['main.ts', 'game', 'screenshots', 'vendor']) {
  if (fs.existsSync(path.join(ROOT, name))) {
    fs.cpSync(path.join(ROOT, name), path.join(BOT, name), { recursive: true });
  }
}
walk(BOT, (p) => {
  fs.chmodSync(p, fs.statSync(p).isDirectory() ? 0o555 : 0o444);
});
fs.mkdirSync(CWD, { recursive: true });
fs.chmodSync(CWD, 0o555);
fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, 'stale.txt'), 'stale from a previous run\n');
fs.mkdirSync(path.join(OUT, 'old-game'));
fs.writeFileSync(path.join(OUT, 'old-game', 'stale.js'), '// stale\n');
execSync(`chown -R 65534:65534 ${OUT}`);
fs.chmodSync(OUT, 0o755);

const mainBefore = sha(path.join(BOT, 'main.ts'));
const srcBefore = sha(path.join(BOT, 'game', 'src', 'main.js'));

function runAsNobody() {
  return execFileSync(
    'setpriv',
    ['--reuid=65534', '--regid=65534', '--clear-groups', NODE, path.join(BOT, 'main.ts')],
    { cwd: CWD, env: { ...process.env, MAKEFUN_OUTPUT_DIR: OUT }, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] },
  );
}

// ---- negative control: deleting the output dir itself must fail here ----
let controlFailed = false;
try {
  execFileSync('setpriv', ['--reuid=65534', '--regid=65534', '--clear-groups', NODE, '-e',
    "require('node:fs').rmSync(process.argv[1], {recursive:true})", OUT],
    { cwd: CWD, stdio: 'ignore' });
} catch (e) {
  controlFailed = true;
  console.log('negative control: rmSync(output) as 65534 fails as expected (exit ' + e.status + ')');
}
if (!controlFailed) fail('negative control passed — the sim would NOT catch the rmSync bug');

// ---- run 1 ----
let out1;
try {
  out1 = runAsNobody();
} catch (e) {
  console.error('run 1 stderr:', e.stderr);
  fail('run 1 exited ' + e.status);
}
console.log('run 1 exit 0');
if (fs.existsSync(path.join(OUT, 'stale.txt'))) fail('run 1 did not clear stale.txt');
if (fs.existsSync(path.join(OUT, 'old-game'))) fail('run 1 did not clear old-game/');
const dossier1 = fs.readFileSync(path.join(OUT, 'dossier.json'));
console.log('run 1 dossier.json:', dossier1.length, 'bytes');
const dossier1sha = sha(path.join(OUT, 'dossier.json'));

// ---- run 2 (same /output: the copies from run 1 must be clearable) ----
let out2;
try {
  out2 = runAsNobody();
} catch (e) {
  console.error('run 2 stderr:', e.stderr);
  fail('run 2 exited ' + e.status + ' (second run into the same /output)');
}
console.log('run 2 exit 0');
const dossier2sha = sha(path.join(OUT, 'dossier.json'));
if (dossier1sha !== dossier2sha) fail('dossier.json differs between run 1 and run 2');
console.log('dossier.json byte-identical across both runs');

// ---- repo copy unmodified ----
if (sha(path.join(BOT, 'main.ts')) !== mainBefore) fail('main.ts was modified by the run');
if (sha(path.join(BOT, 'game', 'src', 'main.js')) !== srcBefore) fail('game/src/main.js was modified by the run');
console.log('repo copy unmodified');
console.log('GRADER-SIM OK');
