// Utilidades compartidas por los scripts de la skill video-demo.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { spawnSync } from 'node:child_process';

export const SKILL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const REPO = path.resolve(SKILL, '..', '..', '..');
export const VIDEOS = path.join(REPO, 'videos');
export const W = 1080;
export const H = 1920;

export function fallar(msg) {
  console.error(`✘ ${msg}`);
  process.exit(1);
}

/** Argumentos: posicionales y --opcion valor / --bandera */
export function args(argv = process.argv.slice(2)) {
  const pos = [];
  const op = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const k = a.slice(2);
      const sig = argv[i + 1];
      if (sig !== undefined && !sig.startsWith('--')) { op[k] = sig; i++; } else op[k] = true;
    } else pos.push(a);
  }
  return { pos, op };
}

export function leerJSON(p, def) {
  if (!fs.existsSync(p)) {
    if (def !== undefined) return def;
    fallar(`No existe ${p}`);
  }
  try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch (e) { fallar(`${p} no es JSON válido: ${e.message}`); }
}

export function guardarJSON(p, data) {
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, JSON.stringify(data, null, 2) + '\n');
}

/** Carpeta del video (ruta o nombre dentro de videos/) y su video.json */
export function proyecto(arg) {
  if (!arg) fallar('Falta la carpeta del video (p. ej. videos/2026-12-09-hablar-con-avatar).');
  let dir = path.resolve(arg);
  if (!fs.existsSync(dir) && fs.existsSync(path.join(VIDEOS, arg))) dir = path.join(VIDEOS, arg);
  if (!fs.existsSync(path.join(dir, 'video.json'))) fallar(`${dir} no tiene video.json.`);
  return { dir, video: leerJSON(path.join(dir, 'video.json')) };
}

export const sha1 = (s) => crypto.createHash('sha1').update(s).digest('hex');
export const fileUrl = (p) => pathToFileURL(p).href;
export const mb = (n) => `${(n / 1024 / 1024).toFixed(1)} MB`;
export const r3 = (x) => Math.round(x * 1000) / 1000;

/** playwright-core del repo */
export function playwright() {
  const req = createRequire(path.join(REPO, 'package.json'));
  try { return req('playwright-core'); } catch { fallar('No encuentro playwright-core: corre npm install en el repo.'); }
}

export function correr(cmd, argv, opts = {}) {
  const r = spawnSync(cmd, argv, { encoding: 'utf8', maxBuffer: 1 << 26, ...opts });
  if (r.error) fallar(`No se pudo correr ${cmd}: ${r.error.message}`);
  if (r.status !== 0) fallar(`${cmd} falló:\n${(r.stderr || r.stdout || '').slice(-2500)}`);
  return r.stdout;
}

export function duracionAudio(archivo) {
  const out = correr('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', archivo]);
  return Number(out.trim()) || 0;
}

/** Variables de .env del repo (sin pisar las del entorno) */
export function env(nombre) {
  if (process.env[nombre]) return process.env[nombre];
  const p = path.join(REPO, '.env');
  if (fs.existsSync(p)) {
    for (const linea of fs.readFileSync(p, 'utf8').split('\n')) {
      const m = linea.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
      if (m && m[1] === nombre) return m[2].replace(/^["']|["']$/g, '');
    }
  }
  return null;
}

/** Normaliza una palabra para comparar: sin acentos, minúsculas, solo letras y números */
export const norm = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');

/** Texto que se narra: sin [acotaciones] */
export const sinAcotaciones = (s) => String(s).replace(/\[[^\]]*\]/g, ' ').replace(/\s+/g, ' ').trim();

/** videos/.gitignore: lo pesado o regenerable no va al repo */
export function asegurarGitignore() {
  const gi = path.join(VIDEOS, '.gitignore');
  if (fs.existsSync(gi)) return;
  fs.mkdirSync(VIDEOS, { recursive: true });
  fs.writeFileSync(gi, ['_tmp/', 'toma/', 'voz/', 'motor/', 'fixtures/', '_cache/', '_pruebas-voz/', '*.mp4', '*.m4a', ''].join('\n'));
}
