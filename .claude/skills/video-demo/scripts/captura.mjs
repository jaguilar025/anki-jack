// Graba una "toma": abre la app real (servidor de desarrollo) en un teléfono de 1080×1920,
// corre escena.mjs del video (toques, texto, esperas, marcas) en tiempo real y guarda:
//   toma/frames/NNNNNN.jpg   cada cuadro que pinta Chrome (hasta 60 por segundo)
//   toma/audios/*            cada audio que la app reproduce (voz del avatar, sonidos)
//   toma/toma.json + toma.js cuadros con su segundo, marcas, toques y audios
//   toma/toma.mp4            la toma cruda para verla (sin efectos)
// Las respuestas de /api/* se guardan en fixtures/ la primera vez y se reutilizan después,
// así cada toma sale igual. --grabar-respuestas las vuelve a pedir al backend real.
// Uso: node captura.mjs <carpeta> [--ver] [--grabar-respuestas]
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { args, proyecto, playwright, guardarJSON, fallar, sha1, r3, correr, duracionAudio, W, H, VIDEOS, asegurarGitignore } from './lib.mjs';

const { pos, op } = args();
const { dir, video } = proyecto(pos[0]);
const app = video.app || {};
const URL_APP = (app.url || 'http://localhost:5173').replace(/\/$/, '');
const VW = app.viewport?.ancho || 432;
const VH = Math.round((VW * H) / W);
const ESCALA = W / VW;
const SIN_FIXTURE = app.sinFixture || ['/api/soniox', '/api/version', '/api/tts_version'];

const escenaPath = path.join(dir, 'escena.mjs');
if (!fs.existsSync(escenaPath)) fallar('Falta escena.mjs en la carpeta del video.');
try { await fetch(URL_APP); } catch { fallar(`La app no responde en ${URL_APP}. Corre "npm run dev" en el repo y vuelve a intentar.`); }

const tomaDir = path.join(dir, 'toma');
fs.rmSync(tomaDir, { recursive: true, force: true });
fs.mkdirSync(path.join(tomaDir, 'frames'), { recursive: true });
fs.mkdirSync(path.join(tomaDir, 'audios'), { recursive: true });
const fixDir = path.join(dir, 'fixtures');
fs.mkdirSync(fixDir, { recursive: true });
// Lo que no depende del video (modelos de avatar) se guarda una vez para todos
const COMPARTIDO = ['/api/avatar-download'];
const cacheDir = path.join(VIDEOS, '_cache');
asegurarGitignore();

const { chromium } = playwright();
const browser = await chromium.launch({
  channel: 'chrome',
  headless: !op.ver,
  args: [
    `--force-device-scale-factor=${ESCALA}`, // cuadros de 1080×1920 reales a 60 fps
    '--autoplay-policy=no-user-gesture-required',
    '--ignore-gpu-blocklist', '--enable-gpu',
    '--use-fake-ui-for-media-stream',
  ],
});
const ctx = await browser.newContext({
  viewport: { width: VW, height: VH },
  deviceScaleFactor: 1,
  isMobile: true,
  hasTouch: true,
  locale: app.locale || 'es-MX',
  timezoneId: app.zonaHoraria || 'America/Mexico_City',
  colorScheme: app.tema || 'light',
  permissions: ['microphone'],
});

// Estado inicial (localStorage) y ganchos de audio, antes de que cargue la app
const almacen = { 'onboarding-companion-chosen': 'true', 'onboarding-home-tour-done': 'true', ...(app.localStorage || {}) };
await ctx.addInitScript((almacen) => {
  if (!sessionStorage.getItem('__videoDemo')) {
    sessionStorage.setItem('__videoDemo', '1');
    for (const [k, v] of Object.entries(almacen)) localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v));
  }
  // Herramientas de desarrollo fuera de cuadro
  const css = '[id*="vue-devtools"],[class*="vue-devtools"],vite-error-overlay{display:none!important}';
  document.addEventListener('DOMContentLoaded', () => { const s = document.createElement('style'); s.textContent = css; document.head.append(s); });
  // Audios que reproduce la app: se mandan a la captura para mezclarlos en el video
  const blobs = new Map();
  const crear = URL.createObjectURL;
  URL.createObjectURL = function (o) { const u = crear.call(this, o); if (o instanceof Blob) blobs.set(u, o); return u; };
  const play = HTMLMediaElement.prototype.play;
  let n = 0;
  HTMLMediaElement.prototype.play = function () {
    const el = this;
    if (el instanceof HTMLVideoElement || el.muted) return play.apply(this, arguments);
    const id = `${++n}`;
    const t = Date.now() / 1000;
    const src = el.currentSrc || el.src;
    const desde = el.currentTime || 0;
    const blob = blobs.get(src);
    (async () => {
      let b64 = null;
      if (blob) {
        const buf = new Uint8Array(await blob.arrayBuffer());
        let s = '';
        for (let i = 0; i < buf.length; i += 0x8000) s += String.fromCharCode.apply(null, buf.subarray(i, i + 0x8000));
        b64 = btoa(s);
      }
      window.__capAudio?.({ id, t, desde, b64, tipo: blob?.type || '', url: blob ? null : src, volumen: el.volume });
    })();
    const fin = () => { window.__capAudioFin?.({ id, t: Date.now() / 1000 }); el.removeEventListener('pause', fin); el.removeEventListener('ended', fin); };
    el.addEventListener('pause', fin);
    el.addEventListener('ended', fin);
    return play.apply(this, arguments);
  };
}, almacen);

// --- Respuestas del backend: simuladas, grabadas o reales ---
const colas = new Map(); // ruta → [respuestas simuladas]
let usadas = 0, grabadas = 0;
await ctx.route('**/api/**', async (route) => {
  const req = route.request();
  const u = new URL(req.url());
  const cola = colas.get(u.pathname);
  if (cola?.length) {
    let r = cola.shift();
    if (typeof r === 'function') r = await r(req);
    if (r?.archivo) return route.fulfill({ status: 200, path: path.resolve(dir, r.archivo) });
    if (r?.status || r?.body) return route.fulfill(r);
    return route.fulfill({ json: r });
  }
  if (SIN_FIXTURE.some((p) => u.pathname.startsWith(p))) return route.continue();
  const clave = sha1(`${req.method()} ${u.pathname}${u.search} ${req.postData() || ''}`).slice(0, 16);
  const carpeta = COMPARTIDO.some((p) => u.pathname.startsWith(p)) ? cacheDir : fixDir;
  const base = path.join(carpeta, `${u.pathname.replace(/\W+/g, '_')}-${clave}`);
  if (fs.existsSync(`${base}.json`) && fs.existsSync(`${base}.bin`) && !op['grabar-respuestas']) {
    const g = JSON.parse(fs.readFileSync(`${base}.json`, 'utf8'));
    usadas++;
    return route.fulfill({ status: g.status, headers: g.headers, body: fs.readFileSync(`${base}.bin`) });
  }
  const resp = await route.fetch({ timeout: 120000 });
  const body = await resp.body();
  const headers = resp.headers();
  delete headers['content-encoding']; delete headers['content-length']; delete headers['transfer-encoding'];
  if (resp.ok()) {
    fs.mkdirSync(carpeta, { recursive: true });
    fs.writeFileSync(`${base}.bin`, body);
    fs.writeFileSync(`${base}.json`, JSON.stringify({ url: u.pathname + u.search, peticion: (req.postData() || '').slice(0, 4000), status: resp.status(), headers }, null, 2));
    grabadas++;
  }
  return route.fulfill({ status: resp.status(), headers, body });
});

const page = await ctx.newPage();
page.on('pageerror', (e) => console.log(`! Error en la app: ${e.message}`));

// --- Audios ---
const audios = [];
const pendientesAudio = [];
let nPlay = 0, nPlayVisto = 0;
await page.exposeBinding('__capAudio', (_src, d) => {
  nPlay++;
  const tarea = (async () => {
    let archivo;
    if (d.b64) {
      const ext = /wav/.test(d.tipo) ? 'wav' : /ogg/.test(d.tipo) ? 'ogg' : 'mp3';
      archivo = `audios/${d.id}.${ext}`;
      fs.writeFileSync(path.join(tomaDir, archivo), Buffer.from(d.b64, 'base64'));
    } else if (d.url) {
      const ext = (path.extname(new URL(d.url).pathname) || '.mp3').slice(1);
      archivo = `audios/${d.id}.${ext}`;
      const r = await ctx.request.get(d.url);
      fs.writeFileSync(path.join(tomaDir, archivo), await r.body());
    }
    if (archivo) audios.push({ id: d.id, t: d.t, desde: d.desde, volumen: d.volumen, archivo });
  })();
  pendientesAudio.push(tarea);
});
const finesAudio = new Map();
await page.exposeBinding('__capAudioFin', (_src, d) => finesAudio.set(d.id, d.t));

// --- Cuadros ---
const cdp = await ctx.newCDPSession(page);
const frames = [];
let escribiendo = Promise.resolve();
cdp.on('Page.screencastFrame', (f) => {
  const i = frames.length + 1;
  frames.push(f.metadata.timestamp);
  const buf = Buffer.from(f.data, 'base64');
  escribiendo = escribiendo.then(() => fs.promises.writeFile(path.join(tomaDir, 'frames', `${String(i).padStart(6, '0')}.jpg`), buf));
  cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {});
});

// --- API para escena.mjs ---
const marcas = {};
const toques = [];
const ahora = () => Date.now() / 1000;
const loc = (x) => (typeof x === 'string' ? page.locator(x).first() : x);
const audiosSonando = () => audios.filter((a) => !finesAudio.has(a.id)).length;
const api = {
  page, ctx, url: URL_APP,
  /** Abre una ruta de la app */
  ir: (ruta) => page.goto(URL_APP + ruta, { waitUntil: 'domcontentloaded' }),
  /** Pone una marca con nombre en el segundo actual de la toma (para M('nombre') en video.html) */
  marca: (nombre) => { marcas[nombre] = ahora(); },
  esperar: (ms) => page.waitForTimeout(ms),
  /** Espera a que un selector se vea (o a que una función de página devuelva algo verdadero) */
  esperarA: (x, ms = 30000) => (typeof x === 'function' ? page.waitForFunction(x, null, { timeout: ms }) : loc(x).waitFor({ state: 'visible', timeout: ms })),
  /** Espera a que un aviso de carga ("Cargando avatar…") aparezca (si va a aparecer) y desaparezca */
  async esperarCarga(texto = 'Cargando', { aparecer = 4000, ms = 90000 } = {}) {
    const hay = (tx) => document.body.innerText.includes(tx);
    await page.waitForFunction(hay, texto, { timeout: aparecer }).catch(() => {});
    await page.waitForFunction((tx) => !document.body.innerText.includes(tx), texto, { timeout: ms });
  },
  /** Toca un elemento como un dedo y lo anota para dibujar el toque en el video */
  async tocar(x, { marca, fx = 0.5, fy = 0.5 } = {}) {
    const l = loc(x);
    await l.waitFor({ state: 'visible', timeout: 30000 });
    await l.scrollIntoViewIfNeeded();
    const b = await l.boundingBox();
    const px = b.x + b.width * fx, py = b.y + b.height * fy;
    const t = ahora();
    if (marca) marcas[marca] = t;
    toques.push({ t, x: r3(px * ESCALA), y: r3(py * ESCALA) });
    await page.touchscreen.tap(px, py);
  },
  /** Escribe como una persona (letra por letra) en un campo */
  async escribir(x, texto, { retraso = 75, marca } = {}) {
    const l = loc(x);
    await api.tocar(l, { marca });
    for (const c of texto) { await page.keyboard.insertText(c); await page.waitForTimeout(retraso); }
  },
  /** Respuestas simuladas para una ruta del backend, en orden. Objeto = JSON; {archivo}; {status, body}; o función(req) */
  responder(ruta, ...respuestas) { colas.set(ruta, [...(colas.get(ruta) || []), ...respuestas.flat()]); },
  /** Atajo para /api/chat con el formato de la app: '日本語[ES]traducción[EMOTION]happy' */
  chat(...textos) { api.responder('/api/chat', textos.flat().map((c) => ({ message: { role: 'assistant', content: c } }))); },
  /** Espera a que la app reproduzca un audio nuevo (desde el último esperarVoz) y a que termine */
  async esperarVoz({ empezar = 30000, terminar = 60000 } = {}) {
    const t0 = Date.now();
    while (nPlay <= nPlayVisto) {
      if (Date.now() - t0 > empezar) throw new Error('No empezó a sonar ningún audio.');
      await page.waitForTimeout(50);
    }
    nPlayVisto = nPlay;
    await Promise.all(pendientesAudio);
    const t1 = Date.now();
    while (audiosSonando() > 0) {
      if (Date.now() - t1 > terminar) throw new Error('El audio no terminó.');
      await page.waitForTimeout(50);
    }
  },
};

const escena = (await import(pathToFileURL(escenaPath).href + `?v=${Date.now()}`)).default;
if (typeof escena !== 'function') fallar('escena.mjs debe exportar por defecto una función async ({ ...api }).');

console.log(`Grabando la toma (${VW}×${VH} CSS → ${W}×${H})…`);
await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 90, maxWidth: W, maxHeight: H, everyNthFrame: 1 });
const tInicio = ahora();
marcas.__inicio = tInicio;
let errorEscena = null;
try {
  await escena(api);
} catch (e) {
  errorEscena = e;
}
await page.waitForTimeout(300);
await cdp.send('Page.stopScreencast').catch(() => {});
await escribiendo;
await Promise.all(pendientesAudio);
await browser.close();
if (!frames.length) fallar('No se grabó ningún cuadro.');

// Tiempos relativos al primer cuadro
const t0 = frames[0];
const rel = (t) => r3(t - t0);
const finToma = rel(frames[frames.length - 1]) + 0.5;
const tAudios = audios.sort((a, b) => a.t - b.t).map((a) => {
  const dur = duracionAudio(path.join(tomaDir, a.archivo));
  const fin = finesAudio.has(a.id) ? rel(finesAudio.get(a.id)) : rel(a.t) + dur - a.desde;
  return { archivo: a.archivo, t: rel(a.t), fin: r3(Math.min(fin, rel(a.t) + dur - a.desde)), desde: r3(a.desde), volumen: a.volumen };
});
const toma = {
  ancho: W, alto: H, escala: ESCALA,
  duracion: r3(finToma),
  frames: frames.map(rel),
  marcas: Object.fromEntries(Object.entries(marcas).map(([k, v]) => [k, rel(v)])),
  toques: toques.map((x) => ({ ...x, t: rel(x.t) })),
  audios: tAudios,
};
guardarJSON(path.join(tomaDir, 'toma.json'), toma);
fs.writeFileSync(path.join(tomaDir, 'toma.js'), `window.TOMA = ${JSON.stringify(toma)};\n`);

// toma.mp4 a 60 fps constantes para verla cruda
const lista = frames.map((_, i) => `file 'frames/${String(i + 1).padStart(6, '0')}.jpg'\nduration ${r3((frames[i + 1] ?? frames[i] + 0.5) - frames[i])}`).join('\n')
  + `\nfile 'frames/${String(frames.length).padStart(6, '0')}.jpg'\n`;
fs.writeFileSync(path.join(tomaDir, 'frames.txt'), lista);
correr('ffmpeg', ['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', 'frames.txt', '-vf', 'fps=60,format=yuv420p', '-c:v', 'libx264', '-crf', '20', '-preset', 'veryfast', 'toma.mp4'], { cwd: tomaDir });

const fps = frames.length / Math.max(0.1, frames[frames.length - 1] - t0);
console.log(`✔ Toma de ${toma.duracion}s · ${frames.length} cuadros (${fps.toFixed(0)} fps promedio) · ${toques.length} toques · ${tAudios.length} audios · ${Object.keys(marcas).length - 1} marcas`);
console.log(`  Respuestas del backend: ${usadas} de fixtures, ${grabadas} grabadas nuevas. Toma cruda: ${path.join(tomaDir, 'toma.mp4')}`);
if (errorEscena) fallar(`escena.mjs falló a los ${(ahora() - tInicio).toFixed(1)}s: ${errorEscena.message}\n  (la toma parcial quedó guardada para revisarla)`);
