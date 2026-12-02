// Willowmere Garden — entrypoint. Copies game/ and screenshots/ into the
// output directory and writes dossier.json with make.fun's own library.
// Runs on Node 22, standard library only, no build step, no network.
import { buildDossier } from './vendor/makefun-game.ts';
import { chmodSync, cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

function chmodTree(p: string): void {
  const st = statSync(p);
  chmodSync(p, st.isDirectory() ? 0o755 : 0o644);
  if (st.isDirectory()) {
    for (const e of readdirSync(p)) chmodTree(join(p, e));
  }
}

function copyTree(name: string): void {
  const src = join(repoRoot, name);
  const dst = join(outDir, name);
  if (!existsSync(src)) throw new Error('missing ' + name + '/ in the repository');
  cpSync(src, dst, { recursive: true });
  // The repo copy is read-only (0444/0555), so the copy inherits modes no
  // one can delete or the collector cannot read. Restore normal modes.
  chmodTree(dst);
}

// The grader pre-creates /output owned by uid 65534 but its parent / is
// not writable by that user, so deleting /output itself fails with EACCES
// (this is what killed the first submission). Clear only its contents.
mkdirSync(outDir, { recursive: true });
for (const entry of readdirSync(outDir)) {
  rmSync(join(outDir, entry), { recursive: true, force: true });
}
copyTree('game');
copyTree('screenshots');

const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
});
writeFileSync(join(outDir, 'dossier.json'), dossier);
