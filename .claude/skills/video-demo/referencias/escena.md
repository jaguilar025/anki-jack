# La toma: `escena.mjs` y `captura.mjs`

`escena.mjs` exporta una función `async` que recibe la API y maneja la app como lo haría una persona.
Corre **en tiempo real** con el servidor de desarrollo (`npm run dev`, en `http://localhost:5173`).
No tiene que coincidir con la duración del video: luego se recorta con clips. Lo que importa es que
cada momento útil quede entre dos marcas.

```js
export default async function escena({ ir, tocar, escribir, esperar, esperarA, esperarCarga, esperarVoz, marca, chat, responder, page }) {
  chat('こんにちは！[ES]¡Hola![EMOTION]happy');
  await ir('/avatar-chat');
  await esperarCarga('Cargando avatar');
  marca('listo');
  await tocar('button.ribbon:has-text("Hablar con")', { marca: 'empezar' });
  await esperarVoz();
  marca('saludo-fin');
}
```

## API

| Función | Qué hace |
|---|---|
| `ir(ruta)` | Abre una ruta de la app (`'/avatar-chat'`, `'/draw-kanji'`…) |
| `marca(nombre)` | Guarda el segundo actual de la toma. En video.html: `M('nombre')` |
| `tocar(sel, { marca, fx, fy })` | Toca un elemento (selector de Playwright o Locator) en el punto `fx`/`fy` de su caja (0.5/0.5 = el centro). Queda anotado y el video dibuja el dedo ahí |
| `escribir(sel, texto, { retraso, marca })` | Toca el campo y escribe letra por letra (75 ms por letra). Sirve con japonés |
| `esperar(ms)` | Pausa fija. Úsala poco: es mejor esperar a algo concreto |
| `esperarA(sel \| fn, ms)` | Espera a que un selector se vea o a que una función de página devuelva `true` |
| `esperarCarga(texto)` | Espera a que aparezca un aviso de carga (si va a aparecer) y a que desaparezca |
| `esperarVoz()` | Espera a que la app reproduzca un audio nuevo (desde el último `esperarVoz`) y a que termine |
| `chat(...contenidos)` | Respuestas de `/api/chat`, en orden, con el formato de la app: `japonés[ES]traducción[EMOTION]happy` (happy, sad, angry, surprised, relaxed, neutral) |
| `responder(ruta, ...respuestas)` | Respuestas simuladas para cualquier ruta: objeto (JSON), `{ archivo: 'mock/x.png' }`, `{ status, body, headers }` o `(req) => …` |
| `page`, `ctx` | Playwright directo para lo que falte (gestos, arrastres en canvas) |

Para dibujar en un canvas (kanji), usa `page.mouse` o `page.touchscreen` con los puntos del trazo y
anota el toque inicial con `marca()`. El dedo automático solo aparece en `tocar()`. Para arrastres,
agrega toques extra en video.html (`toques: [[t, x, y]]`).

## Estado inicial

`video.json` → `app`:

- `localStorage`: claves que se ponen antes de cargar la app. Por defecto ya se saltan el onboarding
  (`onboarding-companion-chosen`, `onboarding-home-tour-done`). Para otros estados, busca la clave en
  `src/` (`useLocalStorage('…')`). Algunas útiles:
  - `app-locale`: `es`, `en` o `ja`.
  - `avatar-selected`: id del avatar (ver `src/stores/avatarSettings.js`).
  - `avatar-background`: fondo.
  - `companion-names`: `{ "<avatarId>": "nombre" }`.
  - `conversation-lesson`: lección (1–15).
- `viewport.ancho`: 432 por defecto. El alto sale solo (9:16) y la escala es 1080/ancho.
- `locale`, `tema` (`light` o `dark`), `zonaHoraria`.

Cada captura empieza con un navegador limpio: solo existe lo que pongas en `localStorage`.

## Respuestas del backend

- Lo que no simulas con `chat()` o `responder()` va al backend real la primera vez y se guarda en
  `fixtures/` (cuerpo `.bin` + `.json` con la petición). Las siguientes tomas lo reutilizan. Así, el
  audio de VOICEVOX de cada frase se pide una sola vez.
- `--grabar-respuestas` ignora los fixtures y vuelve a pedirlo todo.
- No se graban `/api/soniox`, `/api/version` ni `/api/tts_version` (cámbialo con `app.sinFixture`).
- Los modelos de avatar (`/api/avatar-download`) se guardan una sola vez para todos los videos, en
  `videos/_cache/`.
- Si cambias el texto de `chat()`, la petición de audio cambia y se genera un fixture nuevo.

## Lo que deja

`toma/toma.json` (y `toma.js` para el video):

- `frames`: el segundo de cada cuadro. Chrome solo manda cuadro cuando algo cambia: un hueco
  significa pantalla quieta.
- `marcas`: el segundo de cada marca.
- `toques`: `t`, y `x`/`y` en px del cuadro de 1080×1920.
- `audios`: `archivo`, `t`, `fin`, `desde`. Es lo que sonó en la app; se mezcla en el render solo
  dentro de los clips a velocidad 1.

`toma/toma.mp4` es la toma cruda a 60 fps, para verla.

## Micrófono

Para mostrar dictado (Soniox), lo más fiable es escribir el texto con `escribir()` y, si la pantalla
del dictado importa, simularla con `responder('/api/soniox/key', …)`. Grabar voz real por el
micrófono no es reproducible. Si hace falta de verdad, Chrome acepta
`--use-file-for-fake-audio-capture=archivo.wav`: agrégalo en `captura.mjs` y anótalo en `supuestos.md`.
