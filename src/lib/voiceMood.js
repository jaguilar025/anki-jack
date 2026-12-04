// Estilo de voz VOICEVOX según el ánimo, si el personaje lo tiene (cada uno trae estilos
// distintos: 喜び, わーい, なみだめ, かなしみ…). Si no hay ninguno, su estilo por defecto.
//   voiceStyleFor(character, 'happy' | 'calm' | 'sad') → id de estilo (number)

/** Nombres de estilo por ánimo, en orden de preferencia */
const MOOD_STYLES = {
  happy: ['喜び', 'わーい', 'たのしい', 'うきうき', '元気', '楽々', 'あまあま'],
  calm: ['ノーマル', 'ふつう'],
  sad: ['なみだめ', 'かなしみ', '悲しみ', 'かなしい', 'しっとり', 'おちつき'],
}

export function voiceStyleFor(character, mood) {
  if (!character) return null
  const styles = character.styles?.filter((s) => s.type === 'talk') ?? []
  for (const name of MOOD_STYLES[mood] ?? []) {
    const style = styles.find((s) => s.name === name)
    if (style) return style.id
  }
  return character.id_style_default
}

/** Texto para la voz: quita la marca de furigana "漢字[かんじ]" → "漢字" */
export const speakable = (ja) => ja.replace(/\[[^\]]*\]/g, '')
