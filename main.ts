import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, type DossierCaps } from './vendor/makefun-game.ts';

const repository = fileURLToPath(new URL('.', import.meta.url));
const output = process.env.MAKEFUN_OUTPUT_DIR ?? join(repository, 'out');
const caps: DossierCaps = {
  text_max_bytes: 163_840,
  screenshots: { max: 4, max_bytes: 262_144 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1_000,
};

// Fresh writes give the scorer readable output even when the source tree is read-only.
function copyTree(source: string, target: string) {
  mkdirSync(target, { recursive: true, mode: 0o755 });
  for (const entry of readdirSync(source, { withFileTypes: true })) {
    const from = join(source, entry.name);
    const to = join(target, entry.name);
    if (entry.isDirectory()) copyTree(from, to);
    else if (entry.isFile()) writeFileSync(to, readFileSync(from), { mode: 0o644 });
    else throw new Error('Unsupported entry in source tree: ' + from);
  }
}

for (const folder of ['game', 'screenshots']) {
  copyTree(join(repository, folder), join(output, folder));
}
writeFileSync(join(output, 'dossier.json'), buildDossier(output, caps), { mode: 0o644 });
console.log('Built ' + output);
