// main.ts — hands the Dompet Mahendra budget site in.
// Copies app/ and screenshots/ into the output directory, then writes
// /output/dossier.json with buildDossier from vendor/makefun-frontend.ts.
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output.
// Node 22, standard library only, no build step.

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

// My own pre-flight checks, before the library sees anything: the site
// entry point must exist, and every screenshot must fit the gate's limits.
function checkInputs(): void {
  const index = join(repoRoot, 'app', 'index.html');
  if (!existsSync(index)) throw new Error(`main.ts: missing ${index}`);
  const shotsDir = join(repoRoot, 'screenshots');
  const shots = readdirSync(shotsDir).filter((n) => !n.startsWith('.'));
  if (shots.length < 3 || shots.length > 4) {
    throw new Error(`main.ts: expected 3-4 screenshots, found ${shots.length}`);
  }
  for (const name of shots) {
    const bytes = statSync(join(shotsDir, name)).size;
    if (bytes > 256 * 1024) throw new Error(`main.ts: ${name} is ${bytes} bytes, over the 256 KiB cap`);
  }
  console.log(`main.ts: ${shots.length} screenshots OK, index.html present`);
}

function sha256Hex(bytes: Uint8Array): string {
  return createHash('sha256').update(bytes).digest('hex');
}

function main(): void {
  checkInputs();

  // Start from a clean output directory so a stale file can never leak in.
  rmSync(join(outDir, 'app'), { recursive: true, force: true });
  rmSync(join(outDir, 'screenshots'), { recursive: true, force: true });
  rmSync(join(outDir, 'dossier.json'), { force: true });
  mkdirSync(outDir, { recursive: true });

  cpSync(join(repoRoot, 'app'), join(outDir, 'app'), { recursive: true });
  cpSync(join(repoRoot, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });

  const dossier = buildDossier(outDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
    app_path_max_bytes: 1000,
  });
  writeFileSync(join(outDir, 'dossier.json'), dossier);

  // My own receipt line: what landed, and the dossier's fingerprint.
  const appFiles = readdirSync(join(outDir, 'app'));
  console.log(`main.ts: wrote ${outDir} (app files: ${appFiles.join(', ')})`);
  console.log(`main.ts: dossier sha256 ${sha256Hex(new TextEncoder().encode(dossier))}`);
}

main();
