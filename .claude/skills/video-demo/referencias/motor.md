# Edición: `video.html` y `Motor.iniciar({...})`

El cuadro sale del segundo `t` de la edición. No uses `setTimeout`, transiciones ni animaciones CSS:
todo se anima con funciones de `t`.

```html
<div id="stage"><div id="ui"></div></div>
<script src="voz/linea-de-tiempo.js"></script>   <!-- window.LINEA -->
<script src="toma/toma.js"></script>             <!-- window.TOMA -->
<script src="motor/motor.js"></script>
<script> Motor.iniciar({ … }) </script>
```

Capas, de abajo arriba:

- `.cam`: cuadros de la toma y dedos. Se mueve con la cámara.
- `#ui`: subtítulos, stickers y título. Fija a la pantalla.
- `.flash`.
- `.cierre`.

Las coordenadas van siempre en px del cuadro de 1080×1920.

## Tiempos

- `S('s03')` → `{ inicio, fin, palabras }` del segmento de voz.
- `P('s03', 'palabra', n)` → segundo en que la voz empieza esa palabra. Busca por prefijo, sin acentos
  ni mayúsculas; `n` sirve para la enésima vez que aparece.
- `M('marca')` → segundo de la toma con esa marca (de `escena.mjs`).
- `Motor.duracion` → fin de la voz más `cola`.

## Campos

| Campo | Qué es |
|---|---|
| `clips` | `[[en, desde, hasta, vel], …]`. Desde el segundo `en` de la edición se ve la toma desde `desde`. Si llega a `hasta` antes del siguiente clip, se congela. `vel` 1 por defecto: 2 acelera y 0.5 hace cámara lenta. El audio de la app solo suena en clips a velocidad 1 |
| `camara` | `[[t, { x, y, s, r }, dur, curva], …]`. En `t` empieza a moverse y llega en `dur` (0.45 por defecto). `s` es el zoom (1 = cuadro completo) y `r` la rotación en grados. Curvas: `golpe` (por defecto, se pasa un poco y regresa), `suave`, `rapida`, `elastica`, `lineal`. Lo que no pongas se mantiene |
| `sacudidas` | `[[t, fuerza 0–1], …]`. Trauma que dura 0.45 s |
| `titulo` | `{ html, desde, hasta, y }`. Gancho grande que cae como sello; `<em>` va en dorado. `y` es 300 por defecto |
| `subtitulos` | Automáticos desde la voz, con la palabra actual en dorado. `{ y, maxPalabras: 3, maxLetras: 18, ocultar: [[a, b]], posiciones: [[a, b, 'arriba' \| 'centro' \| 'abajo' \| px]] }`, o `false` para quitarlos. Un segmento con `"subtitulos": false` en video.json no lleva subtítulo |
| `pops` | `[[t, html, { x, y, rot, dur, estilo, sfx }], …]`. Estilos: `sticker` (píldora blanca), `combo` (texto dorado grande), `burbuja` (globo rosa, para traducir lo que dice la compañera; `<small>` para una segunda línea). `sfx`: `pop` por defecto, o `false` |
| `cierre` | `{ html, desde }`. Pantalla final de cielo azul; `<em>` en dorado y `<span class="boton">`. Entra después de la voz por defecto |
| `transicion` | `'flash'` (por defecto): destello y empujón de zoom en cada corte. `'zoom'`: solo el empujón. `'ninguna'` |
| `dedo` | `false` quita los dedos automáticos de los toques de la toma |
| `toques` | Toques extra `[[t, x, y]]` en tiempo de edición |
| `sonidos` | Efectos extra `[[t, nombre, volumen]]`. Nombres en `recursos/sfx/` (`tap`, `pop`, `whoosh`, `ding`, `golpe`, `combo`) o un `.wav` en `sfx/` de la carpeta del video |
| `sfxToques` | `false` quita el clic de cada toque |
| `volumenApp` | Volumen de la voz del avatar en la mezcla (1 por defecto) |
| `escena(t)` | Gancho para efectos propios sobre el DOM |
| `revisar` | Tiempos extra para `cuadros.mjs --auto` |

Sonidos automáticos: `tap` en cada toque, `pop` en cada sticker, `whoosh` antes de cada corte,
`golpe` con el título y `ding` con el cierre.

Música: en `video.json`, `"musica": { "archivo": "musica.mp3", "volumen": 0.25 }`. Baja sola cuando
hay voz. Solo usa música con licencia que el usuario confirme.

## Zonas seguras (9:16)

TikTok, Reels y Shorts tapan unos 220 px arriba, unos 400 px abajo (texto y botones) y unos 140 px a
la derecha (íconos). Subtítulos, stickers y lo que se explica van dentro; tecla G en el reproductor.
En `/avatar-chat`, el globo de la app ocupa más o menos de y=1330 a y=1480 y la barra de entrada
llega hasta y=1900. Los subtítulos van en y≈1150 para no tapar el globo.

## Patrones

- **Saltar esperas:** un clip termina justo antes de "Generando respuesta…" y el siguiente empieza
  cuando suena la respuesta. El flash disimula el salto.
- **Dejar hablar a la compañera:** clip a velocidad 1 que cubre su audio completo, el segmento de voz
  siguiente con `inicio` después de que ella termine, y un pop `burbuja` con la traducción.
- **Zoom a la cara cuando habla:** `[t, { x: 540, y: 650, s: 1.6 }]` y volver con
  `[t2, { s: 1 }, 0.4, 'suave']`.
- **Énfasis en una palabra:** zoom con golpe en `P('s04', 'japonés') - 0.1`, más un sticker o una
  sacudida pequeña.
- **Cámara lenta para un trazo:** clip con `vel: 0.5`. El audio de la app no suena en ese clip.
- **Gancho visual:** abre con el avatar en zoom (s 1.3–1.5) y el título encima. La primera imagen ya
  tiene que ser interesante.
