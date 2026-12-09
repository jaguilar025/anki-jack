---
name: video-demo
description: Hace videos verticales (1080×1920, TikTok/Reels/Shorts) de アルタモ que muestran la app real en uso, con narración joven y con energía (OpenAI TTS), toques de dedo, zooms con golpe, subtítulos karaoke, stickers y efectos de sonido, para que se sienta como un videojuego. Úsala cuando pidan un video, demo, tráiler, reel, short o tutorial en video de la app o de una de sus áreas (avatar, kanji, Lens, palabras), y para ajustar o volver a generar uno.
---

# Video demo de アルタモ

アルタモ es un juego para aprender japonés, no una plataforma seria. Los videos se ven como un clip
de un juego que alguien recomienda: rápidos, con ritmo, con voz joven y emocionada, y con la app
moviéndose de verdad (avatar 3D hablando, trazos de kanji, la cámara de Lens).

`SKILL` = esta carpeta (`.claude/skills/video-demo`). Los scripts se corren desde la raíz del repo con
`node SKILL/scripts/<script>.mjs <carpeta-del-video>`.

## Cómo funciona

1. **Voz** (`voz.mjs`): el guion de `video.json` se narra con `gpt-4o-mini-tts` y unas instrucciones de
   estilo (`scripts/estilo.mjs`). whisper-1 da el segundo de cada palabra. Resultado: `narracion.m4a`
   y `voz/linea-de-tiempo.js`.
2. **Toma** (`captura.mjs`): Playwright abre **la app real** (`npm run dev`) en un teléfono de
   432×768 CSS a 2.5× (1080×1920) y corre `escena.mjs` **en tiempo real**: toques, texto, esperas y
   marcas. Se guarda cada cuadro que pinta Chrome (hasta 60 fps), los toques, las marcas y cada audio
   que reproduce la app (la voz del avatar). Las respuestas de `/api/*` se graban en `fixtures/` la
   primera vez y después se reutilizan, así que cada toma sale igual y no gasta API.
3. **Edición** (`video.html` + `motor/motor.js`): recorta la toma en clips, los acomoda con la voz y
   pone encima los efectos: dedo en cada toque, cámara con zoom de golpe, sacudidas, flash en cada
   corte, título gancho, subtítulos karaoke automáticos, stickers y cierre. Todo depende del segundo
   `t`, así que lo que ves en el reproductor es lo que se graba.
4. **Render** (`render.mjs`): graba `video.html` cuadro por cuadro y mezcla narración + voz del
   avatar + efectos de sonido (+ música opcional que baja sola cuando hay voz) a -14 LUFS.

Por qué no se recrean las pantallas en HTML (como la skill de Tablia): el avatar 3D/Live2D, los
canvas y las animaciones de motion-v no se pueden imitar. Grabar la app real además garantiza que
nada de la interfaz sea inventado.

## Flujo de trabajo

**0. Una vez por computadora.** Hace falta Chrome, ffmpeg, `npm install` en el repo y
`OPENAI_API_KEY` en `.env`. Los efectos de sonido ya están en `recursos/sfx/` (para regenerarlos:
`node SKILL/scripts/sfx.mjs`).

**1. Entender el pedido.** Qué flujo se muestra, para quién y qué debe sentir quien lo ve. Ubica en
`src/router` y `src/views` las pantallas y lee los handlers de lo que se va a tocar: qué carga, qué
llama al backend, qué suena. Si falta algo que cambia el video (qué flujo, qué dice la compañera),
pregunta. Lo demás lo decides tú y lo anotas en `supuestos.md`.

**2. Crear la carpeta.** `node SKILL/scripts/nuevo.mjs <slug> --titulo "…"` → `videos/<fecha>-<slug>/`.

**3. Guion.** Escríbelo en `video.json` siguiendo `referencias/tono.md`, que es obligatoria: gancho
en 1.5 s, frases cortas, tú, ritmo de juego, de 20 a 45 s. Enséñale el guion al usuario antes de
generar la voz. Después corre `node SKILL/scripts/voz.mjs <carpeta>` y lee `voz/palabras.md`.
Si es la primera vez o el usuario quiere elegir voz: `node SKILL/scripts/probar-voz.mjs` y pídele que
escuche `videos/_pruebas-voz/index.html`. **Tú no puedes oír los audios**: no digas que una voz
"suena bien".

**4. Escena.** Escribe `escena.mjs`: qué se toca y qué responde la app (API en `referencias/escena.md`).
Con `chat(...)` controlas lo que dice la compañera, y debe ser una respuesta que la app daría de
verdad. Pon una `marca()` antes y después de cada momento que vayas a usar. Graba con
`node SKILL/scripts/captura.mjs <carpeta>` (`--ver` abre la ventana para mirar). Mira `toma/toma.mp4`
o sus cuadros para confirmar que la app hizo lo esperado.

**5. Edición.** En `video.html`: clips (`M('marca')`) sincronizados con la voz (`S()`, `P()`), cámara,
pops y cierre. API y reglas de ritmo en `referencias/motor.md`. El reproductor se abre directo en el
navegador: espacio reproduce, ←/→ avanza y G muestra las zonas seguras de TikTok.

**6. Revisar.** `node SKILL/scripts/cuadros.mjs <carpeta> --auto --hoja`, y lee `_tmp/cuadros/hoja.jpg`
y los PNG que haga falta. Revisa que:
- nada importante quede bajo un subtítulo o sticker, ni fuera de las zonas seguras;
- el dedo esté sobre lo que la voz nombra;
- no haya ningún tramo de más de 3 s sin cambio;
- la cara del avatar no quede cortada en los zooms.

Corrige y repite. Problemas conocidos: `referencias/trampas.md`.

**7. Render.** Primero `node SKILL/scripts/render.mjs <carpeta> --borrador` (rápido). Cuando el usuario
lo apruebe, `render.mjs <carpeta>` en segundo plano. Comprueba duración, que tenga audio y un cuadro en
un momento clave (`ffprobe`, `ffmpeg -ss`).

**8. Entregar.** Ruta del MP4 y de `video.html`, el guion final y un resumen de `supuestos.md`
(respuestas simuladas, estado inicial, textos por confirmar).

## Reglas

- **La app es real y no se maquilla.** No se edita la interfaz para el video. Si algo se ve mal en la
  toma, se arregla en la app (pregunta antes) o se recorta. Los efectos van encima y nunca simulan
  ser parte de la app.
- **Las respuestas simuladas deben ser creíbles:** el formato y el nivel que la app produce de verdad.
  Anótalas en `supuestos.md`.
- **No inventes nombre ni logo de la app.** El nombre final no está decidido (PRODUCT.md). El cierre
  usa el texto que el usuario confirme; mientras tanto queda como TODO.
- **Japonés correcto.** Todo el japonés que aparezca en stickers o subtítulos se revisa (kana, kanji,
  traducción).
- Para publicar o subir un video a cualquier lado, pide permiso antes.

## Costos

TTS y whisper: centavos por video, y la voz solo se regenera en los segmentos que cambian. La toma
reutiliza las respuestas grabadas: `--grabar-respuestas` las vuelve a pedir (chat, VOICEVOX…) y gasta
API. Los modelos de avatar se guardan una vez en `videos/_cache/`.
