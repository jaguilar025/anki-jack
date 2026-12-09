// Genera la narración de video.json con OpenAI TTS (gpt-4o-mini-tts + instrucciones de estilo)
// y saca el segundo de cada palabra transcribiendo el audio con whisper-1.
// Uso: node voz.mjs <carpeta> [--forzar]
//
// Escribe en <carpeta>/voz/:
//   <id>.mp3              un audio por segmento (solo se regenera el que cambió)
//   linea-de-tiempo.js    window.LINEA para el video (S / P del motor)
//   linea-de-tiempo.json  lo mismo para los scripts
//   palabras.md           tabla legible: en qué segundo se dice cada palabra
// y <carpeta>/narracion.m4a con todos los segmentos ya acomodados.
import fs from 'node:fs';
import path from 'node:path';
import { args, proyecto, env, leerJSON, guardarJSON, fallar, sha1, r3, norm, sinAcotaciones, correr, duracionAudio } from './lib.mjs';
import { ESTILO_POR_DEFECTO } from './estilo.mjs';

const { pos, op } = args();
const { dir, video } = proyecto(pos[0]);
const vozDir = path.join(dir, 'voz');
fs.mkdirSync(vozDir, { recursive: true });

const KEY = env('OPENAI_API_KEY');
if (!KEY) fallar('Falta OPENAI_API_KEY (en .env del repo o en el entorno).');

const cfg = {
  modelo: video.voz?.modelo || 'gpt-4o-mini-tts',
  voz: video.voz?.voz || 'coral',
  estilo: video.voz?.estilo || ESTILO_POR_DEFECTO,
  tempo: Number(video.voz?.tempo || 1), // >1 acelera sin cambiar el tono (ffmpeg atempo)
};
const segs = video.segmentos || [];
if (!segs.length) fallar('video.json no tiene segmentos.');
const ids = new Set();
for (const s of segs) {
  if (!s.id || !s.texto) fallar('Cada segmento necesita "id" y "texto".');
  if (ids.has(s.id)) fallar(`El id ${s.id} está repetido.`);
  ids.add(s.id);
  s.subtitulo = sinAcotaciones(s.texto);
  s.dice = sinAcotaciones(s.dice || s.texto); // "dice": cómo debe sonar si difiere del subtítulo
  if (s.estilo && typeof s.estilo !== 'string') fallar(`${s.id}: "estilo" debe ser texto.`);
}

async function tts(s, archivo) {
  const instrucciones = s.estilo ? `${cfg.estilo}\nEn esta frase: ${s.estilo}` : cfg.estilo;
  for (let intento = 0; intento < 3; intento++) {
    const res = await fetch('https://api.openai.com/v1/audio/speech', {
      method: 'POST',
      headers: { Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: cfg.modelo, voice: cfg.voz, input: s.dice, instructions: instrucciones, response_format: 'wav' }),
    });
    if (res.ok) {
      const crudo = archivo.replace(/\.mp3$/, '.crudo.wav');
      fs.writeFileSync(crudo, Buffer.from(await res.arrayBuffer()));
      // Quita el silencio del principio y del final, aplica el tempo y deja mp3
      const filtro = [
        'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.02',
        'areverse', 'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05', 'areverse',
        ...(cfg.tempo !== 1 ? [`atempo=${cfg.tempo}`] : []),
      ].join(',');
      correr('ffmpeg', ['-y', '-v', 'error', '-i', crudo, '-af', filtro, '-ar', '44100', '-c:a', 'libmp3lame', '-q:a', '2', archivo]);
      fs.rmSync(crudo);
      return;
    }
    const err = await res.text();
    if (res.status < 500 && res.status !== 429) fallar(`OpenAI TTS (${s.id}): ${res.status} ${err.slice(0, 300)}`);
    await new Promise((r) => setTimeout(r, 2000 * (intento + 1)));
  }
  fallar(`OpenAI TTS (${s.id}) no respondió después de 3 intentos.`);
}

async function transcribir(s, archivo) {
  const form = new FormData();
  form.append('file', new Blob([fs.readFileSync(archivo)], { type: 'audio/mpeg' }), path.basename(archivo));
  form.append('model', 'whisper-1');
  form.append('response_format', 'verbose_json');
  form.append('timestamp_granularities[]', 'word');
  form.append('language', video.idioma || 'es');
  form.append('prompt', s.dice);
  const res = await fetch('https://api.openai.com/v1/audio/transcriptions', { method: 'POST', headers: { Authorization: `Bearer ${KEY}` }, body: form });
  if (!res.ok) fallar(`Whisper (${s.id}): ${res.status} ${(await res.text()).slice(0, 300)}`);
  return (await res.json()).words || [];
}

/**
 * Pone a cada palabra del subtítulo el segundo en que la voz la dice.
 * Busca cada palabra del guion entre las siguientes de whisper; las que no encuentra
 * (p. ej. japonés que whisper escribe distinto) se interpolan entre sus vecinas.
 */
function alinear(texto, oidas, dur) {
  const tokens = texto.split(/\s+/).filter(Boolean);
  const res = tokens.map((w) => ({ w, t: null, f: null }));
  let j = 0;
  for (const r of res) {
    const k = norm(r.w);
    if (!k) continue;
    for (let d = 0; d < 4 && j + d < oidas.length; d++) {
      const o = norm(oidas[j + d].word);
      if (o && (o === k || o.startsWith(k) || k.startsWith(o))) {
        r.t = oidas[j + d].start; r.f = oidas[j + d].end; j += d + 1; break;
      }
    }
  }
  // Interpolar los huecos
  const conocidos = res.map((r, i) => (r.t != null ? i : -1)).filter((i) => i >= 0);
  for (let i = 0; i < res.length; i++) {
    if (res[i].t != null) continue;
    const a = [...conocidos].reverse().find((k) => k < i);
    const b = conocidos.find((k) => k > i);
    const ta = a != null ? res[a].f : 0;
    const tb = b != null ? res[b].t : dur;
    const ia = a ?? -1, ib = b ?? res.length;
    // Las palabras que faltan se reparten el hueco entre la anterior conocida y la siguiente
    const paso = (tb - ta) / (ib - ia - 1);
    res[i].t = ta + paso * (i - ia - 1);
    res[i].f = res[i].t + paso;
  }
  const faltan = res.length - conocidos.length;
  return { palabras: res.map((r) => ({ w: r.w, t: r3(r.t), f: r3(r.f) })), faltan };
}

// 1. Generar solo lo que cambió
const cachePath = path.join(vozDir, 'cache.json');
const cache = leerJSON(cachePath, {});
const firma = (s) => sha1(JSON.stringify([cfg, s.estilo || '', s.dice, s.subtitulo]));
const pendientes = segs.filter((s) => op.forzar || cache[s.id]?.firma !== firma(s) || !fs.existsSync(path.join(vozDir, `${s.id}.mp3`)));
if (pendientes.length) {
  console.log(`Generando voz (${cfg.modelo}, ${cfg.voz}${cfg.tempo !== 1 ? `, tempo ${cfg.tempo}` : ''}) para ${pendientes.length} segmento(s)…`);
  for (const s of pendientes) {
    const archivo = path.join(vozDir, `${s.id}.mp3`);
    await tts(s, archivo);
    const dur = duracionAudio(archivo);
    const { palabras, faltan } = alinear(s.subtitulo, await transcribir(s, archivo), dur);
    cache[s.id] = { firma: firma(s), duracion: r3(dur), palabras };
    console.log(`  ${s.id}: ${dur.toFixed(2)} s${faltan ? ` (${faltan} palabra(s) interpoladas)` : ''}`);
  }
  for (const k of Object.keys(cache)) if (!ids.has(k)) { delete cache[k]; fs.rmSync(path.join(vozDir, `${k}.mp3`), { force: true }); }
  guardarJSON(cachePath, cache);
} else console.log('La voz ya estaba al día.');

// 2. Línea de tiempo: cada segmento empieza tras el anterior más una pausa, salvo "inicio" fijo
let fin = video.inicio ?? 0.4;
const linea = [];
segs.forEach((s, i) => {
  const c = cache[s.id];
  const inicio = s.inicio ?? (i === 0 ? fin : fin + (s.pausaAntes ?? video.pausa ?? 0.25));
  linea.push({
    id: s.id, texto: s.subtitulo, subtitulos: s.subtitulos !== false,
    inicio: r3(inicio), fin: r3(inicio + c.duracion),
    palabras: c.palabras.map((w) => ({ w: w.w, t: r3(inicio + w.t), f: r3(inicio + w.f) })),
  });
  fin = Math.max(fin, inicio + c.duracion);
});
for (let i = 1; i < linea.length; i++) {
  if (linea[i].inicio < linea[i - 1].fin) console.log(`! ${linea[i].id} empieza (${linea[i].inicio}s) antes de que termine ${linea[i - 1].id} (${linea[i - 1].fin}s): se enciman.`);
}
const finVoz = r3(Math.max(...linea.map((l) => l.fin)));
const duracion = r3(video.duracion ?? finVoz + (video.cola ?? 3));
const datos = { finVoz, duracion, segmentos: linea };
guardarJSON(path.join(vozDir, 'linea-de-tiempo.json'), datos);
fs.writeFileSync(path.join(vozDir, 'linea-de-tiempo.js'), `window.LINEA = ${JSON.stringify(datos)};\n`);

let md = `# Palabras con su segundo\n\nVoz: ${cfg.voz} · fin de la voz ${finVoz}s · duración ${duracion}s\n`;
for (const l of linea) {
  md += `\n## ${l.id} (${l.inicio}–${l.fin} s)\n\n${l.texto}\n\n| s | palabra |\n|---|---|\n`;
  md += l.palabras.map((p) => `| ${p.t.toFixed(2)} | ${p.w} |`).join('\n') + '\n';
}
fs.writeFileSync(path.join(vozDir, 'palabras.md'), md);

// 3. narracion.m4a con cada segmento en su lugar
const entradas = linea.flatMap((l) => ['-i', path.join(vozDir, `${l.id}.mp3`)]);
const filtro = linea.map((l, i) => `[${i}]adelay=${Math.round(l.inicio * 1000)}:all=1[a${i}]`).join(';')
  + `;${linea.map((_, i) => `[a${i}]`).join('')}amix=inputs=${linea.length}:normalize=0,apad,atrim=0:${duracion}[out]`;
correr('ffmpeg', ['-y', '-v', 'error', ...entradas, '-filter_complex', filtro, '-map', '[out]', '-c:a', 'aac', '-b:a', '192k', path.join(dir, 'narracion.m4a')]);
console.log(`✔ Línea de tiempo: ${linea.length} segmentos, voz hasta ${finVoz}s, video de ${duracion}s. Revisa voz/palabras.md.`);
