// main.ts — the hand-in program for Willowmere Garden v3.
// The grader runs `node /bot/main.ts` as uid 65534, with no network, a
// read-only repo, an empty pre-created /output owned by the runner, and a
// parent directory it cannot write to. So this program NEVER deletes or
// chmods /output itself: it only clears the contents, copies the game and
// screenshots in, restores normal permissions on the copies, and writes a
// deterministic dossier.json. All paths resolve from import.meta.url.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const BOT_DIR = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = process.env.MAKEFUN_OUTPUT_DIR || '/output';

function sha256(file: string): string {
  return crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
}

function walk(dir: string, base: string, out: string[]): string[] {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    const p = path.join(dir, entry.name);
    const rel = path.relative(base, p);
    if (entry.isDirectory()) walk(p, base, out);
    else out.push(rel);
  }
  return out;
}

function clearContents(dir: string): void {
  // Only the contents: the directory itself belongs to the runner.
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    fs.rmSync(p, { recursive: true, force: true });
  }
}

function chmodTree(dir: string): void {
  // Files copied out of the read-only repo keep mode 0444/0555; restore
  // normal permissions so a second run can clear them again.
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      fs.chmodSync(p, 0o755);
      chmodTree(p);
    } else {
      fs.chmodSync(p, 0o644);
    }
  }
}

function copyTree(src: string, dst: string): void {
  fs.mkdirSync(dst, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, entry.name);
    const d = path.join(dst, entry.name);
    if (entry.isDirectory()) copyTree(s, d);
    else fs.copyFileSync(s, d);
  }
}

function main(): void {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  clearContents(OUT_DIR);

  const gameSrc = path.join(BOT_DIR, 'game');
  const shotsSrc = path.join(BOT_DIR, 'screenshots');
  copyTree(gameSrc, path.join(OUT_DIR, 'game'));
  if (fs.existsSync(shotsSrc)) copyTree(shotsSrc, path.join(OUT_DIR, 'screenshots'));
  chmodTree(OUT_DIR);

  // Deterministic dossier: no timestamps, files sorted, hashes stable.
  const files: { path: string; sha256: string; bytes: number }[] = [];
  for (const rel of walk(path.join(OUT_DIR, 'game'), path.join(OUT_DIR, 'game'), [])) {
    const full = path.join(OUT_DIR, 'game', rel);
    files.push({ path: 'game/' + rel.split(path.sep).join('/'), sha256: sha256(full), bytes: fs.statSync(full).size });
  }
  const shots: { path: string; sha256: string; bytes: number }[] = [];
  if (fs.existsSync(path.join(OUT_DIR, 'screenshots'))) {
    for (const rel of walk(path.join(OUT_DIR, 'screenshots'), path.join(OUT_DIR, 'screenshots'), [])) {
      const full = path.join(OUT_DIR, 'screenshots', rel);
      shots.push({ path: 'screenshots/' + rel.split(path.sep).join('/'), sha256: sha256(full), bytes: fs.statSync(full).size });
    }
  }
  files.sort((a, b) => a.path.localeCompare(b.path));
  shots.sort((a, b) => a.path.localeCompare(b.path));

  const dossier = {
    title: 'Willowmere Garden — The Living Soil',
    competition: 'best-gardening-game-20261201-2200',
    version: 'v3',
    summary: 'A 28-day gardening year where the soil itself is the opponent, the ally and the score. Every bed remembers what grew in it (Nutrients, Moisture, Tilth persist across days); rotation pays x1.25 for a new family and x0.5 for the same one; legumes rebuild the soil. One well per day funds three competing uses: watering, compost tea, preserves. Aphids, drought, frost and winter attack on a schedule the calendar shows in advance. Three festival goals pay +500 each.',
    mechanics: [
      'soil memory: N/W/Tilth per bed, persistent across days',
      'rotation: different family x1.25, same family x0.5 + blight risk',
      'legumes give 10 N on plant, 5 N on harvest; roots give 10 Tilth',
      'overwatering (W>=90) leaches 10 N',
      'season ledger: well budget Spring 14 / Summer 7 / Autumn 10 / Winter 8',
      'water three-way: bed +40 W, compost tea +15 N, preserves 3 units -> 1 jar',
      'aphids land day 3, spread one bed per day, ladybug 15c clears',
      'frost front from day 17, one row per day, mulch shields a bed',
      'winter stalls non-hardy crops; jars sell double',
      'festival goals +500 each; final score = coins + jars*12 + avgN*5 + goals*500',
    ],
    crops: 12,
    beds: 16,
    days: 28,
    files,
    screenshots: shots,
  };
  fs.writeFileSync(path.join(OUT_DIR, 'dossier.json'), JSON.stringify(dossier, null, 2) + '\n');
  console.log('Willowmere Garden v3: wrote ' + files.length + ' game files, ' + shots.length + ' screenshots, dossier.json');
}

main();
