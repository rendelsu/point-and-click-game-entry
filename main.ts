// The Fog Bell hand-in program (Node 22, standard library only, plain JavaScript syntax).
// It copies this repository's game/ and screenshots/ folders into the output directory and
// writes dossier.json there with buildDossier from the vendored make.fun library, so the
// judge reads the same summary the scorer rebuilds. Outside the grader, MAKEFUN_OUTPUT_DIR
// stands in for /output:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { chmodSync, cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoDir = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps: text_max_bytes shapes the dossier bytes, the rest make this program
// refuse exactly what the scorer would refuse (over 4 screenshots or one over 256 KiB,
// over 993 entries in game/, over 48 MiB of game files, a game path over 1000 bytes).
const dossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

if (!existsSync(join(repoDir, 'game', 'index.html'))) {
  console.error('main.ts: game/index.html is missing beside this file');
  process.exit(1);
}

process.umask(0o022);
mkdirSync(outDir, { recursive: true, mode: 0o755 });
cpSync(join(repoDir, 'game'), join(outDir, 'game'), { recursive: true });
mkdirSync(join(outDir, 'screenshots'), { recursive: true, mode: 0o755 });
if (existsSync(join(repoDir, 'screenshots'))) {
  cpSync(join(repoDir, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });
}

try {
  const dossierFile = join(outDir, 'dossier.json');
  writeFileSync(dossierFile, buildDossier(outDir, dossierCaps));
  chmodSync(dossierFile, 0o644);
} catch (err) {
  console.error('main.ts: no dossier.json written: ' + err.message);
  process.exitCode = 1;
}
