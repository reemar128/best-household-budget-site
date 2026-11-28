/* DompetKeluarga — penyerah entri.
 *
 * Menyalin app/ dan screenshots/ dari repositori ini ke direktori
 * keluaran, lalu menulis dossier.json dari keduanya dengan
 * buildDossier dari vendor/makefun-frontend.ts. Hanya memakai
 * pustaka standar Node; tidak ada jaringan, tidak ada penulisan
 * lain. Dijalankan dua kali harus menghasilkan byte yang sama.
 */

import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const REPO_ROOT = dirname(fileURLToPath(import.meta.url));
const OUT_DIR = process.env.MAKEFUN_OUTPUT_DIR || '/output';

const CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216
};

function handIn(): void {
  mkdirSync(OUT_DIR, { recursive: true });
  cpSync(join(REPO_ROOT, 'app'), join(OUT_DIR, 'app'), { recursive: true });
  cpSync(join(REPO_ROOT, 'screenshots'), join(OUT_DIR, 'screenshots'), { recursive: true });
  const dossier = buildDossier(REPO_ROOT, CAPS);
  writeFileSync(join(OUT_DIR, 'dossier.json'), dossier);
  console.log(`DompetKeluarga handed in: app/ + screenshots/ + dossier.json (${dossier.length} bytes) -> ${OUT_DIR}`);
}

handIn();
