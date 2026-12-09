// Genera la misma frase con varias voces (y estilos) para escucharlas y elegir.
// Uso: node probar-voz.mjs [--frase "…"] [--voces coral,nova] [--estilo "…"] [--tempo 1.08]
// Deja los mp3 y una página para escucharlos en videos/_pruebas-voz/. Cuesta centavos.
import fs from 'node:fs';
import path from 'node:path';
import { args, env, fallar, VIDEOS, correr, asegurarGitignore } from './lib.mjs';
import { ESTILO_POR_DEFECTO, VOCES_JOVENES } from './estilo.mjs';

const { op } = args();
const KEY = env('OPENAI_API_KEY');
if (!KEY) fallar('Falta OPENAI_API_KEY.');
const frase = op.frase || '¿Quieres hablar japonés sin morir de vergüenza? Mira esto: le dices こんにちは y ella te responde. ¡Literal, como un videojuego!';
const voces = op.voces ? String(op.voces).split(',') : VOCES_JOVENES;
const estilo = op.estilo || ESTILO_POR_DEFECTO;
const tempo = Number(op.tempo || 1);
const out = path.join(VIDEOS, '_pruebas-voz');
fs.mkdirSync(out, { recursive: true });
asegurarGitignore();

const filas = [];
for (const voz of voces) {
  const res = await fetch('https://api.openai.com/v1/audio/speech', {
    method: 'POST',
    headers: { Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ model: 'gpt-4o-mini-tts', voice: voz, input: frase, instructions: estilo, response_format: 'wav' }),
  });
  if (!res.ok) { console.log(`! ${voz}: ${res.status} ${(await res.text()).slice(0, 200)}`); continue; }
  const crudo = path.join(out, `${voz}.wav`);
  fs.writeFileSync(crudo, Buffer.from(await res.arrayBuffer()));
  const mp3 = path.join(out, `${voz}${tempo !== 1 ? `-t${tempo}` : ''}.mp3`);
  correr('ffmpeg', ['-y', '-v', 'error', '-i', crudo, ...(tempo !== 1 ? ['-af', `atempo=${tempo}`] : []), '-c:a', 'libmp3lame', '-q:a', '2', mp3]);
  fs.rmSync(crudo);
  filas.push(`<tr><td><b>${voz}</b></td><td><audio controls src="${path.basename(mp3)}"></audio></td></tr>`);
  console.log(`  ${voz} ✔`);
}
fs.writeFileSync(path.join(out, 'index.html'), `<!doctype html><meta charset="utf-8"><title>Voces</title>
<body style="font-family:system-ui;padding:24px;max-width:720px"><h1>Pruebas de voz</h1><p>${frase}</p>
<table cellpadding="8">${filas.join('')}</table><details><summary>Estilo</summary><pre style="white-space:pre-wrap">${estilo}</pre></details></body>`);
console.log(`✔ Abre ${path.join(out, 'index.html')} y elige la voz.`);
