import { describe, expect, it } from 'vitest'
import { toSegments } from '@/composables/useLiveInterpreter'

const o = (text, is_final = true) => ({ text, is_final, translation_status: 'original' })
const tr = (text, is_final = true) => ({ text, is_final, translation_status: 'translation' })
const end = { text: '<end>', is_final: true }

describe('toSegments (intérprete)', () => {
  it('mantiene en una tarjeta la frase aunque la traducción llegue a trozos', () => {
    const segs = toSegments([o('こんにちは。'), tr('Hola.'), o('駅はどこですか？'), tr(' ¿Dónde está la estación?'), end])
    expect(segs).toEqual([{ original: 'こんにちは。駅はどこですか？', translation: 'Hola. ¿Dónde está la estación?', partial: false }])
  })

  it('empieza tarjeta nueva tras el fin de frase', () => {
    const segs = toSegments([o('はい。'), tr('Sí.'), end, o('いいえ'), tr('No', false)])
    expect(segs.map((s) => s.original)).toEqual(['はい。', 'いいえ'])
    expect(segs[1].partial).toBe(true)
  })

  it('la traducción que llega después del fin de frase sigue en su tarjeta', () => {
    const segs = toSegments([o('ありがとう。'), end, tr('Gracias.'), o('またね')])
    expect(segs[0]).toMatchObject({ original: 'ありがとう。', translation: 'Gracias.' })
    expect(segs[1].original).toBe('またね')
  })
})
