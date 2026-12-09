// Genera los efectos de sonido básicos (sintetizados con ffmpeg, sin licencias de por medio)
// en recursos/sfx/. Se pueden reemplazar por archivos .wav propios con el mismo nombre.
// Uso: node sfx.mjs
import fs from 'node:fs';
import path from 'node:path';
import { SKILL, correr } from './lib.mjs';

const out = path.join(SKILL, 'recursos', 'sfx');
fs.mkdirSync(out, { recursive: true });
const A = 'aformat=sample_fmts=fltp:sample_rates=44100:channel_layouts=stereo';
const sonidos = {
  // Toque: clic corto y redondo
  tap: `sine=f=1400:d=0.05,volume=0.9,afade=t=out:st=0.005:d=0.045,${A}`,
  // Pop: burbuja que sube de tono
  pop: `aevalsrc='0.8*sin(2*PI*(300*t+5200*t*t))*exp(-t*28)':d=0.14,${A}`,
  // Whoosh: ruido filtrado que barre
  whoosh: `anoisesrc=d=0.32:c=pink:a=0.9,highpass=f=500,lowpass=f=3200,afade=t=in:d=0.16,afade=t=out:st=0.16:d=0.16,volume=0.8,${A}`,
  // Ding: campanita de acierto
  ding: `aevalsrc='0.5*sin(2*PI*1318*t)*exp(-t*5)+0.25*sin(2*PI*2637*t)*exp(-t*7)+0.12*sin(2*PI*3951*t)*exp(-t*9)':d=0.9,${A}`,
  // Golpe: entrada del título (bombo + chasquido)
  golpe: `aevalsrc='0.9*sin(2*PI*(140-90*t)*t)*exp(-t*14)+0.3*(random(0)-0.5)*exp(-t*60)':d=0.35,${A}`,
  // Combo: arpegio de 3 notas para logros
  combo: `aevalsrc='0.45*(sin(2*PI*784*t)*between(t,0,0.09)+sin(2*PI*988*t)*between(t,0.09,0.18)+sin(2*PI*1319*t)*between(t,0.18,0.6)*exp(-(t-0.18)*5))':d=0.6,${A}`,
};
for (const [nombre, src] of Object.entries(sonidos)) {
  correr('ffmpeg', ['-y', '-v', 'error', '-f', 'lavfi', '-i', src, path.join(out, `${nombre}.wav`)]);
}
console.log(`✔ ${Object.keys(sonidos).length} sonidos en ${out}: ${Object.keys(sonidos).join(', ')}`);
