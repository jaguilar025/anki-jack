import { Hono } from 'hono'
import { openai } from '@ai-sdk/openai'
import { generateText } from 'ai'

/**
 * Traduce texto japonés: POST /api/translate { text, to: 'en' | 'es' | 'zh', context? } → { translation }
 * Con `context` (la oración donde aparece), `text` se trata como una palabra y se devuelve su
 * significado breve en ese contexto (estilo diccionario).
 * Mismo modelo que la conversación, sin razonamiento (rápido y barato).
 */
const MODEL = 'gpt-6-luna'
const LANGUAGES = { en: 'English', es: 'Spanish', zh: 'Simplified Chinese' }
// Ejemplo para partículas, en el idioma de la respuesta (si va en inglés, el modelo tiende a
// responder en inglés aunque se le pida otro idioma)
const PARTICLE_EXAMPLE = { en: 'topic marker', es: 'marcador de tema', zh: '主题标记' }
const MAX_LENGTH = 500

const app = new Hono()

app.post('/', async (c) => {
  try {
    const { text, to = 'en', context } = await c.req.json()
    const source = typeof text === 'string' ? text.trim() : ''
    if (!source) return c.json({ error: 'Falta el texto' }, 400)
    if (source.length > MAX_LENGTH) return c.json({ error: 'Texto demasiado largo' }, 400)
    const lang = LANGUAGES[to] ? to : 'en'
    const language = LANGUAGES[lang]

    const sentence = typeof context === 'string' ? context.trim().slice(0, MAX_LENGTH) : ''
    const result = await generateText({
      model: openai(MODEL),
      providerOptions: { openai: { reasoningEffort: 'none' } },
      instructions: sentence
        ? `Give the meaning of the Japanese word the user sends, as it is used in this sentence: 「${sentence}」. Answer ONLY in ${language}. Reply like a short dictionary entry: 1 to 5 words, no quotes, readings or explanations. For particles or grammar words, give their function briefly (e.g. "${PARTICLE_EXAMPLE[lang]}").`
        : `Translate the user's Japanese text into natural ${language} (answer only in ${language}). The text was recognized automatically (handwriting or photo), so it may be a word, a phrase or a sentence. Reply with the translation only: no quotes, notes, readings or explanations.`,
      prompt: source,
    })
    return c.json({ translation: result.text.trim() })
  } catch (error) {
    console.error('Error al traducir:', error)
    return c.json({ error: 'Error al traducir' }, 500)
  }
})

export default app
