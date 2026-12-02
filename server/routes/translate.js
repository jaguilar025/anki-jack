import { Hono } from 'hono'
import { openai } from '@ai-sdk/openai'
import { generateText } from 'ai'

/**
 * Traduce texto japonés: POST /api/translate { text, to: 'en' | 'es' } → { translation }
 * Mismo modelo que la conversación, sin razonamiento (rápido y barato).
 */
const MODEL = 'gpt-6-luna'
const LANGUAGES = { en: 'English', es: 'Spanish' }
const MAX_LENGTH = 500

const app = new Hono()

app.post('/', async (c) => {
  try {
    const { text, to = 'en' } = await c.req.json()
    const source = typeof text === 'string' ? text.trim() : ''
    if (!source) return c.json({ error: 'Falta el texto' }, 400)
    if (source.length > MAX_LENGTH) return c.json({ error: 'Texto demasiado largo' }, 400)
    const language = LANGUAGES[to] ?? LANGUAGES.en

    const result = await generateText({
      model: openai(MODEL),
      providerOptions: { openai: { reasoningEffort: 'none' } },
      instructions: `Translate the user's Japanese text into natural ${language}. The text was handwritten and recognized automatically, so it may be a word, a phrase or a sentence. Reply with the translation only: no quotes, notes, readings or explanations.`,
      prompt: source,
    })
    return c.json({ translation: result.text.trim() })
  } catch (error) {
    console.error('Error al traducir:', error)
    return c.json({ error: 'Error al traducir' }, 500)
  }
})

export default app
