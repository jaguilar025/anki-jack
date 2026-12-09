# Tono: un videojuego, no un tutorial

El video lo cuenta alguien joven a quien la app ya enganchó. Quien lo ve debe pensar "eso se ve
divertido", no "eso es una herramienta de estudio". Es lo contrario de los videos de Tablia, que son
formales y explican paso a paso.

## Guion

- **Gancho en 1.5 s.** Una pregunta, un reto o un "POV" que toque algo que el público siente. Nunca
  empieces con un saludo, el nombre de la app ni "en este video".
  - ✔ "¿Te da pena hablar japonés?" · "POV: tu compañera de estudio es una chica anime" · "Te reto a dibujar este kanji"
  - ✘ "Hola, hoy te voy a mostrar…" · "Bienvenidos a…" · "En esta sección podrás…"
- **Una idea por frase y frases cortas**: unas 12 palabras como máximo por segmento. Si una frase
  necesita coma, probablemente son dos.
- **Tú y lenguaje de juego.** Usa verbos como desbloquea, sube de nivel, combo, reto, gana y practica,
  y expresiones como "literal", "nivel pro", "mira esto" o "¿viste?", con moderación y en español
  latino neutro. Prohibido: "a continuación", "haga clic", "seleccione", "plataforma", "funcionalidad",
  "gestionar" y "usuario".
- **Muestra y luego di.** La voz reacciona a lo que pasa en pantalla ("¡y te contesta!") en vez de
  anunciar lo que va a pasar ("ahora vamos a enviar un mensaje").
- **Deja hablar a la compañera.** Mientras el avatar dice su frase en japonés, la narradora calla. Al
  oyente le sorprende oírla. Después la narradora puede reaccionar o traducir con un sticker.
- **Cierre con llamada a la acción** corta y en tono de juego ("¿Te animas?", "Tu turno"). No inventes
  el nombre de la app ni la tienda donde se descarga: pregúntalo.
- **Duración:** de 20 a 45 s. Un tráiler general puede llegar a 60 s.

## Ritmo visual

- Algo cambia cada 2–3 s: un corte, un zoom, un toque o un sticker. Nada queda quieto más de 3 s.
- Corta la espera (cargas, "Generando respuesta…") con clips. En la toma la app tarda lo que tarda;
  en el video se ve instantáneo.
- Zoom con golpe (`'golpe'`) sobre lo que la voz nombra y vuelta a la vista completa al cambiar de idea.
- Una sacudida pequeña (0.3–0.5) en un logro o una sorpresa, nunca en todos los cortes.
- Stickers: la traducción de lo que dice la compañera, una reacción ("¡¿QUÉ?!", "+10 XP") o un logro.
  Un máximo de uno a la vez.

## Voz

- Por defecto, `coral` con el estilo de `scripts/estilo.mjs`: chica de ~20 años, gamer y emocionada,
  japonés con pronunciación nativa. Si quieres otra voz, prueba antes con `probar-voz.mjs`.
- `voz.tempo` entre 1.04 y 1.10 le da más energía sin que suene acelerada.
- Para un matiz en una sola frase, usa `"estilo"` en el segmento, por ejemplo
  `"estilo": "whisper it like a secret"` o `"estilo": "shout it, super hyped"`. Las instrucciones van
  en inglés, porque el modelo las sigue mejor.
- Si una palabra suena mal, usa `"dice"` en el segmento: es lo que se lee en voz alta, y `"texto"`
  sigue siendo lo que sale en el subtítulo.

## Ejemplo (avatar, ~25 s)

```json
[
  { "id": "s01", "texto": "¿Te da pena hablar japonés?", "subtitulos": false },
  { "id": "s02", "texto": "Mira, ella es tu compañera de práctica." },
  { "id": "s03", "texto": "Le das a hablar y…", "pausaAntes": 0.1 },
  { "id": "s04", "texto": "¡te saluda en japonés de verdad!", "inicio": 9.8 },
  { "id": "s05", "texto": "Tú le contestas, aunque sea con un こんにちは." },
  { "id": "s06", "texto": "¡Y te felicita! Literal, subes de nivel hablando.", "estilo": "super hyped" },
  { "id": "s07", "texto": "¿Te animas? Tu turno." }
]
```

Entre `s03` y `s04` la narradora deja un hueco (con `inicio` fijo) para que se oiga el saludo de la
compañera, que va en un clip a velocidad 1.
