// Graba el video cuadro por cuadro en paralelo y le mezcla el audio:
// narración + voz/sonidos de la app (de la toma) + efectos de sonido + música opcional (con ducking).
// Uso: node render.mjs <carpeta> [--borrador] [--trabajadores N] [--fps 30]
//   --borrador   540×960 a 15 fps para revisar rápido (<slug>-borrador.mp4)
// Resultado: <carpeta>/<slug>.mp4 (H.264 1080×1920 + AAC, volumen normalizado a -14 LUFS para redes).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { args, proyecto, playwright, fileUrl, fallar, mb, correr, SKILL, W, H } from './lib.mjs';

const { pos, op } = args();
const { dir, video } = proyecto(pos[0]);
const borrador = !!op.borrador;
const fps = Number(op.fps || (borrador ? 15 : video.fps || 30));
const escala = borrador ? 0.5 : 1;
// Cada Chrome a 1080×1920 usa ~400 MB: pocos trabajadores si hay poca memoria libre
const porMemoria = Math.max(1, Math.floor(os.freemem() / (700 * 1024 * 1024)));
const nTrab = Number(op.trabajadores || Math.max(1, Math.min(4, porMemoria, Math.floor(os.cpus().length / 3))));
const tmp = path.join(dir, '_tmp', borrador ? 'render-borrador' : 'render');
fs.rmSync(tmp, { recursive: true, force: true });
fs.mkdirSync(tmp, { recursive: true });
const slug = video.slug || path.basename(dir);
const salida = path.join(dir, `${slug}${borrador ? '-borrador' : ''}.mp4`);
if (!fs.existsSync(path.join(dir, 'toma', 'toma.js'))) fallar('Falta la toma: corre captura.mjs primero.');

const { chromium } = playwright();
const url = fileUrl(path.join(dir, 'video.html')) + '?capture=1';

async function abrir() {
  const browser = await chromium.launch({ channel: 'chrome', args: ['--allow-file-access-from-files'] });
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: escala });
  await page.goto(url);
  await page.waitForFunction(() => window.__ready === true || window.__error, null, { timeout: 60000 });
  const err = await page.evaluate(() => window.__error);
  if (err) { await browser.close(); fallar(`El video tiene un error:\n${err}`); }
  return { browser, page };
}

const prueba = await abrir();
const dur = await prueba.page.evaluate(() => window.__dur);
const mezcla = await prueba.page.evaluate(() => window.__mezcla());
await prueba.browser.close();
const total = Math.round(dur * fps);
const tramo = Math.ceil(total / nTrab);
console.log(`Grabando ${total} cuadros (${dur.toFixed(1)} s a ${fps} fps${borrador ? ', borrador' : ''}) con ${nTrab} trabajador(es)…`);

let hechos = 0, ultimoAvance = Date.now();
const t0 = Date.now();
const vigia = setInterval(() => {
  const s = (Date.now() - t0) / 1000;
  const eta = hechos ? (s / hechos) * (total - hechos) : 0;
  console.log(`  ${hechos}/${total} cuadros · ${s.toFixed(0)} s · faltan ~${eta.toFixed(0)} s`);
  if (Date.now() - ultimoAvance > 30000) console.log('! 30 s sin avance: ¿la computadora se suspendió o Chrome se quedó sin memoria?');
}, 10000);

async function trabajador(k) {
  const desde = k * tramo, hasta = Math.min(total, desde + tramo);
  if (desde >= hasta) return null;
  const archivo = path.join(tmp, `parte-${String(k).padStart(2, '0')}.mp4`);
  const { browser, page } = await abrir();
  const ff = spawn('ffmpeg', [
    '-y', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-',
    '-c:v', 'libx264', '-preset', borrador ? 'veryfast' : 'medium', '-crf', borrador ? '26' : '17',
    '-pix_fmt', 'yuv420p', '-r', String(fps), archivo,
  ], { stdio: ['pipe', 'ignore', 'pipe'] });
  let ffErr = '';
  ff.stderr.on('data', (d) => { ffErr = (ffErr + d).slice(-3000); });
  const fin = new Promise((res) => ff.on('close', res));
  for (let i = desde; i < hasta; i++) {
    await page.evaluate((x) => window.__seek(x), i / fps);
    const buf = await page.screenshot({ type: 'jpeg', quality: 93 });
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
    hechos++; ultimoAvance = Date.now();
  }
  ff.stdin.end();
  const code = await fin;
  await browser.close();
  if (code !== 0) fallar(`ffmpeg falló en la parte ${k}:\n${ffErr}`);
  return archivo;
}

const partes = (await Promise.all(Array.from({ length: nTrab }, (_, k) => trabajador(k)))).filter(Boolean);
clearInterval(vigia);
const lista = path.join(tmp, 'partes.txt');
fs.writeFileSync(lista, partes.map((p) => `file '${p}'`).join('\n'));
const soloVideo = path.join(tmp, 'video.mp4');
correr('ffmpeg', ['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', lista, '-c', 'copy', soloVideo]);

// ---------- Audio ----------
const entradas = [];
const etiquetas = [];
const agregar = (archivo, filtros, etq) => { entradas.push('-i', archivo); const i = entradas.length / 2 - 1; return `[${i}:a]${filtros}[${etq}]`; };
const partesFiltro = [];
const ms = (t) => Math.max(0, Math.round(t * 1000));
const narr = path.join(dir, 'narracion.m4a');
const hayNarracion = fs.existsSync(narr);
if (hayNarracion) partesFiltro.push(agregar(narr, `volume=${video.mezcla?.narracion ?? 1}`, 'narr'));
else console.log('! No hay narracion.m4a: el video queda sin narración (corre voz.mjs).');

mezcla.app.forEach((a, i) => {
  const f = path.join(dir, a.archivo);
  if (!fs.existsSync(f)) return;
  partesFiltro.push(agregar(f, `atrim=${a.desde}:${a.desde + a.dur},asetpts=PTS-STARTPTS,afade=t=out:st=${Math.max(0, a.dur - 0.06)}:d=0.06,volume=${(a.vol * (video.mezcla?.app ?? 0.9)).toFixed(3)},adelay=${ms(a.t)}:all=1`, `app${i}`));
  etiquetas.push(`app${i}`);
});
const sfxDir = path.join(SKILL, 'recursos', 'sfx');
mezcla.sfx.forEach((s, i) => {
  const f = [path.join(dir, 'sfx', `${s.nombre}.wav`), path.join(sfxDir, `${s.nombre}.wav`)].find((x) => fs.existsSync(x));
  if (!f) { console.log(`! No existe el sonido "${s.nombre}" (en recursos/sfx o en la carpeta sfx del video).`); return; }
  partesFiltro.push(agregar(f, `volume=${(s.vol * (video.mezcla?.sfx ?? 0.8)).toFixed(3)},adelay=${ms(s.t)}:all=1`, `sfx${i}`));
  etiquetas.push(`sfx${i}`);
});

const capas = [...(hayNarracion ? ['narr'] : []), ...etiquetas];
let final = null;
if (capas.length) {
  partesFiltro.push(`${capas.map((c) => `[${c}]`).join('')}amix=inputs=${capas.length}:normalize=0:dropout_transition=0[voces]`);
  final = 'voces';
  const musica = video.musica?.archivo ? path.resolve(dir, video.musica.archivo) : null;
  if (musica) {
    if (!fs.existsSync(musica)) fallar(`No existe la música ${musica}.`);
    // La música baja sola cuando hay voz (sidechain) y se desvanece al final
    partesFiltro.push(agregar(musica, `aloop=loop=-1:size=2e9,atrim=0:${dur},volume=${video.musica.volumen ?? 0.25},afade=t=in:d=0.4,afade=t=out:st=${Math.max(0, dur - 1.5)}:d=1.5`, 'mus'));
    partesFiltro.push('[voces]asplit=2[v1][v2]', '[mus][v2]sidechaincompress=threshold=0.03:ratio=8:attack=20:release=350[musd]', '[v1][musd]amix=inputs=2:normalize=0[conmus]');
    final = 'conmus';
  }
  partesFiltro.push(`[${final}]apad,atrim=0:${dur},loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[out]`);
}

if (final) {
  const filtro = path.join(tmp, 'mezcla.txt');
  fs.writeFileSync(filtro, partesFiltro.join(';\n'));
  const audio = path.join(tmp, 'audio.m4a');
  correr('ffmpeg', ['-y', '-v', 'error', ...entradas, '-filter_complex_script', filtro, '-map', '[out]', '-c:a', 'aac', '-b:a', '192k', audio]);
  correr('ffmpeg', ['-y', '-v', 'error', '-i', soloVideo, '-i', audio, '-map', '0:v', '-map', '1:a', '-c', 'copy', '-shortest', '-movflags', '+faststart', salida]);
} else {
  correr('ffmpeg', ['-y', '-v', 'error', '-i', soloVideo, '-c', 'copy', '-movflags', '+faststart', salida]);
}
const s = (Date.now() - t0) / 1000;
console.log(`✔ ${salida} (${mb(fs.statSync(salida).size)}) en ${s.toFixed(0)} s · ${mezcla.app.length} audios de la app · ${mezcla.sfx.length} efectos${video.musica?.archivo ? ' · con música' : ''}`);
