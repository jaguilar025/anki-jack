// Saca cuadros sueltos del video para revisarlos sin grabarlo entero.
// Uso: node cuadros.mjs <carpeta> [t1 t2 …] [--auto] [--hoja]
//   --auto   cortes, pops, cada subtítulo y el cierre (lo que define video.html)
//   --hoja   además, una hoja de contacto con todos (_tmp/cuadros/hoja.jpg) para revisarlos de un vistazo
// Deja PNG de 540×960 en <carpeta>/_tmp/cuadros/.
import fs from 'node:fs';
import path from 'node:path';
import { args, proyecto, playwright, fileUrl, fallar, correr, W, H } from './lib.mjs';

const { pos, op } = args();
const { dir } = proyecto(pos[0]);
const out = path.join(dir, '_tmp', 'cuadros');
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });

const { chromium } = playwright();
const browser = await chromium.launch({ channel: 'chrome', args: ['--allow-file-access-from-files'] });
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 0.5 });
await page.goto(fileUrl(path.join(dir, 'video.html')) + '?capture=1');
await page.waitForFunction(() => window.__ready === true || window.__error, null, { timeout: 60000 });
const err = await page.evaluate(() => window.__error);
if (err) { await browser.close(); fallar(`El video tiene un error:\n${err}`); }

let tiempos = pos.slice(1).map(Number).filter((x) => !Number.isNaN(x));
if (op.auto || !tiempos.length) tiempos = [...new Set([...tiempos, ...(await page.evaluate(() => window.__revisar()))])].sort((a, b) => a - b);
const archivos = [];
for (const t of tiempos) {
  await page.evaluate((x) => window.__seek(x), t);
  const f = path.join(out, `t${t.toFixed(2).padStart(6, '0')}.png`);
  await page.screenshot({ path: f });
  archivos.push(f);
}
await browser.close();
console.log(`✔ ${archivos.length} cuadros en ${out}`);
if (op.hoja && archivos.length) {
  const cols = 5;
  const filas = Math.ceil(archivos.length / cols);
  correr('ffmpeg', ['-y', '-v', 'error', '-pattern_type', 'glob', '-i', path.join(out, 't*.png'),
    '-vf', `scale=270:480,tile=${cols}x${filas}:padding=6:color=white`, '-frames:v', '1', path.join(out, 'hoja.jpg')]);
  console.log(`  Hoja de contacto: ${path.join(out, 'hoja.jpg')} (orden: ${tiempos.map((t) => t.toFixed(1)).join(', ')})`);
}
