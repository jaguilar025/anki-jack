# Problemas conocidos

- **"La app no responde en http://localhost:5173".** Corre `npm run dev` en el repo. La captura usa
  el servidor de desarrollo, con el backend en el mismo proceso.
- **La toma empieza con la pantalla lavada o "Cargando avatar…".** Pon la marca después de
  `esperarCarga('Cargando avatar')` y de una pausa de ~1.5 s: el modelo aparece con un fundido.
- **El primer clip se ve congelado.** Chrome solo manda cuadros cuando algo cambia. Si la pantalla
  estaba quieta, es correcto. Si no, revisa que `desde`/`hasta` caigan dentro de la toma
  (`toma/toma.json → duracion`).
- **No suena la voz del avatar en el video.** Solo se mezcla en clips a velocidad 1 que cubran su
  audio. Mira `toma.json → audios` y el clip que la contiene. En el reproductor del navegador solo
  suena la narración: la mezcla completa sale en el render.
- **El video tarda en responder en la primera toma.** El chat, VOICEVOX y la descarga del avatar van
  al backend real. Desde la segunda toma salen de `fixtures/` y `videos/_cache/`.
- **Una palabra del subtítulo cae a destiempo.** whisper no la reconoció y se interpoló; mira
  `voz.mjs` ("palabras interpoladas") y `voz/palabras.md`. Suele pasar con japonés: usa `"dice"` con la
  palabra en kana, o separa la frase en su propio segmento.
- **El japonés de la narradora suena con acento.** Refuerza en el `"estilo"` del segmento
  ("pronounce こんにちは in native Japanese") o pon el japonés en kana en `"dice"`.
- **Los subtítulos tapan la interfaz.** Cambia `subtitulos.y`, o usa `posiciones` por tramos.
- **El render se queda sin memoria.** Cada Chrome a 1080×1920 usa ~400 MB. `render.mjs` elige los
  trabajadores según la memoria libre; fuerza menos con `--trabajadores 1`.
- **La computadora se suspende.** La captura y el render se detienen. Mantenla despierta.
- **El botón de Vue DevTools u otros overlays de desarrollo aparecen en la toma.** La captura los
  oculta por CSS (`[id*="vue-devtools"]`). Si aparece otro, agrégalo en `captura.mjs`.
- **Cambiaste `motor/motor.js` de la skill.** Cópialo a un video existente con
  `node SKILL/scripts/nuevo.mjs --motor <carpeta>`.
