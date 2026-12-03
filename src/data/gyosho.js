// Práctica de 行書 (escritura semicursiva) por componentes: en 行書 las simplificaciones se aplican
// a las partes del kanji (偏・冠・繞), así que se practica un componente con varios kanji que lo
// llevan. Orden: de los componentes más simples a los más complejos.
//
// Si agregas kanji, regenera la fuente recortada (solo incluye estos kanji):
//   python scripts/build-gyosho-font.py   (instrucciones dentro del script)

export const GYOSHO_UNITS = [
  { id: 'ninben', component: '亻', name: 'にんべん', kanji: ['休', '作', '体', '住', '使', '何'] },
  { id: 'kihen', component: '木', name: 'きへん', kanji: ['校', '村', '林', '様', '橋', '机'] },
  { id: 'sanzui', component: '氵', name: 'さんずい', kanji: ['海', '池', '洗', '泳', '酒', '漢'] },
  { id: 'kuchihen', component: '口', name: 'くちへん', kanji: ['味', '呼', '吸', '唱', '咲', '喫'] },
  { id: 'hihen', component: '日', name: 'ひへん', kanji: ['時', '明', '晴', '映', '暗', '曜'] },
  { id: 'tehen', component: '扌', name: 'てへん', kanji: ['持', '指', '払', '押', '打', '拾'] },
  { id: 'gonben', component: '言', name: 'ごんべん', kanji: ['語', '話', '読', '記', '試', '説'] },
  { id: 'itohen', component: '糸', name: 'いとへん', kanji: ['紙', '終', '練', '線', '組', '結'] },
  { id: 'kanehen', component: '金', name: 'かねへん', kanji: ['銀', '鉄', '鏡', '針', '鈴', '録'] },
  { id: 'ukanmuri', component: '宀', name: 'うかんむり', kanji: ['家', '字', '安', '室', '宿', '客'] },
  { id: 'kusakanmuri', component: '艹', name: 'くさかんむり', kanji: ['花', '茶', '英', '草', '薬', '葉'] },
  { id: 'shinnyou', component: '辶', name: 'しんにょう', kanji: ['近', '遠', '送', '道', '週', '運'] },
]

/** Familia CSS de la fuente 行書 (衡山毛筆フォント行書, dominio público; ver src/assets/main.css) */
export const GYOSHO_FONT = 'Kouzan Gyosho'
/** Para mostrar texto: algunos componentes sueltos (亻 艹 扌 氵 辶) no están en la fuente 行書 */
export const GYOSHO_FONT_STACK = `'${GYOSHO_FONT}', 'Noto Serif JP', serif`
