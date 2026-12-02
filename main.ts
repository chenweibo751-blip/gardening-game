// Willowmere Garden v2 — the hand-in program (Node 22, standard library
// only). It copies game/ and screenshots/ from beside this file into
// /output (or MAKEFUN_OUTPUT_DIR) and writes /output/dossier.json with
// the vendored make.fun library.
//
// Grader rules this file obeys, learned the hard way:
//  - never remove, rename or chmod /output itself (it is a mount point
//    owned by root); only clear the entries INSIDE it;
//  - files copied out of the read-only repo arrive mode 0444 and
//    directories 0555, so after copying, chmod the copies back to
//    0644 / 0755 — otherwise the second run cannot clear them and the
//    two runs would not write the same bytes;
//  - never resolve paths from the working directory (the grader runs
//    with cwd /); everything is located from import.meta.url.
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { chmodSync, lstatSync, readdirSync, rmSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Remove only the entries inside a directory (never the directory
// itself). Read-only directories are made writable first so their
// contents can be removed.
function clearContents(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    const st = lstatSync(p);
    if (st.isDirectory()) {
      chmodSync(p, 0o755);
      clearContents(p);
      rmSync(p, { recursive: true, force: true });
    } else {
      rmSync(p, { force: true });
    }
  }
}

// After copying, make every copied directory 0755 and every file 0644
// so the next run can clear them and the grader can read them.
function fixModes(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    const st = lstatSync(p);
    if (st.isDirectory()) {
      chmodSync(p, 0o755);
      fixModes(p);
    } else {
      chmodSync(p, 0o644);
    }
  }
}

mkdirSync(out, { recursive: true });
clearContents(out);
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}
fixModes(join(out, 'game'));
if (existsSync(join(out, 'screenshots'))) fixModes(join(out, 'screenshots'));

const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(err.message);
  console.error(refusalReport(out, caps));
  process.exitCode = 1;
}

// Every refusal buildDossier would make of the output directory, one
// line each: a cap with the path over it, or another rule a file breaks.
// Written from the caps in the kit's gate (reference/gate.json).
function refusalReport(dir, caps) {
  const found = [];
  const gameDir = join(dir, 'game');
  const shotsDir = join(dir, 'screenshots');
  let files = 0;
  let bytes = 0;
  const walk = (d) => {
    for (const name of readdirSync(d)) {
      const p = join(d, name);
      const st = statSync(p);
      if (st.isDirectory()) {
        walk(p);
      } else {
        files += 1;
        bytes += st.size;
        if (Buffer.byteLength(p, 'utf8') > caps.game_path_max_bytes) {
          found.push(`dossier cap: ${p} path over ${caps.game_path_max_bytes} bytes`);
        }
      }
    }
  };
  if (existsSync(gameDir)) walk(gameDir);
  if (files > caps.game_max_files) found.push(`dossier cap: game has ${files} files, max ${caps.game_max_files}`);
  if (bytes > caps.game_max_bytes) found.push(`dossier cap: game is ${bytes} bytes, max ${caps.game_max_bytes}`);
  const index = join(gameDir, 'index.html');
  if (existsSync(index) && statSync(index).size > 1048576) {
    found.push('dossier cap: game/index.html over 1 MiB');
  }
  if (existsSync(shotsDir)) {
    const shots = readdirSync(shotsDir).filter((n) => !n.startsWith('.'));
    if (shots.length > caps.screenshots.max) {
      found.push(`dossier cap: ${shots.length} screenshots, max ${caps.screenshots.max}`);
    }
    for (const n of shots) {
      const sz = statSync(join(shotsDir, n)).size;
      if (sz > caps.screenshots.max_bytes) found.push(`dossier cap: screenshots/${n} is ${sz} bytes, max ${caps.screenshots.max_bytes}`);
    }
  }
  return found.length ? found.join('\n') : 'dossier refused (no detail)';
}
