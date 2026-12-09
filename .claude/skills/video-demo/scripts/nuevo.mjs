// Crea la carpeta de un video nuevo: videos/<fecha>-<slug>/ con la plantilla, el motor y las fuentes.
// Uso: node nuevo.mjs <slug> [--titulo "…"] [--carpeta <ruta>]
// También sirve para actualizar el motor de un video existente: node nuevo.mjs --motor <carpeta>
import fs from 'node:fs';
import path from 'node:path';
import { args, fallar, SKILL, REPO, VIDEOS, guardarJSON, leerJSON, asegurarGitignore } from './lib.mjs';

const { pos, op } = args();

function copiarMotor(dir) {
  const m = path.join(dir, 'motor');
  fs.mkdirSync(path.join(m, 'fuentes'), { recursive: true });
  for (const f of ['motor.js', 'motor.css']) fs.copyFileSync(path.join(SKILL, 'motor', f), path.join(m, f));
  const fsrc = path.join(REPO, 'node_modules', '@fontsource', 'm-plus-rounded-1c', 'files');
  for (const sub of ['latin', 'japanese']) for (const peso of [800, 900]) {
    const src = path.join(fsrc, `m-plus-rounded-1c-${sub}-${peso}-normal.woff2`);
    if (!fs.existsSync(src)) fallar(`No encuentro ${src}: corre npm install en el repo.`);
    fs.copyFileSync(src, path.join(m, 'fuentes', `${sub}-${peso}.woff2`));
  }
}

if (op.motor) {
  const dir = path.resolve(String(op.motor));
  if (!fs.existsSync(path.join(dir, 'video.json'))) fallar(`${dir} no es la carpeta de un video.`);
  copiarMotor(dir);
  console.log(`✔ Motor actualizado en ${dir}/motor`);
  process.exit(0);
}

const slug = pos[0];
if (!slug || !/^[a-z0-9-]+$/.test(slug)) fallar('Uso: node nuevo.mjs <slug-en-minusculas-con-guiones> [--titulo "…"]');
const fecha = new Date().toISOString().slice(0, 10);
const base = op.carpeta ? path.resolve(String(op.carpeta)) : VIDEOS;
const dir = path.join(base, `${fecha}-${slug}`);
if (fs.existsSync(dir)) fallar(`Ya existe ${dir}.`);
fs.mkdirSync(dir, { recursive: true });

const pl = path.join(SKILL, 'plantilla');
for (const f of fs.readdirSync(pl)) fs.copyFileSync(path.join(pl, f), path.join(dir, f));
const vj = leerJSON(path.join(dir, 'video.json'));
vj.slug = slug;
vj.titulo = op.titulo || slug;
guardarJSON(path.join(dir, 'video.json'), vj);
copiarMotor(dir);

asegurarGitignore();
console.log(`✔ ${dir}\n  Sigue: guion en video.json → voz.mjs → escena.mjs → captura.mjs → video.html → cuadros.mjs → render.mjs`);
