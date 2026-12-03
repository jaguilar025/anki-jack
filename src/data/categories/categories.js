// Categorías "sueltas": se muestran en el nivel raíz del listado.
// Lo normal es crear un .json dentro de una carpeta (ver index.js).
export const categories = {
    /*
    "Marugoto 1": [
      {
        japanese_advance: "学生",
        japanese_basic: "がくせい",
        spanish: "estudiante",
      },
      {
        japanese_advance: "先生",
        japanese_basic: "せんせい",
        spanish: "profesor, maestro, instructor",
      },
      {
        japanese_advance: "受講者",
        japanese_basic: "じゅこうしゃ",
        spanish: "participante, asistente a un curso",
      },
      {
        japanese_advance: "皆さん",
        japanese_basic: "みなさん",
        spanish: "todos ustedes",
      },
      { japanese_advance: "皆", japanese_basic: "みんな", spanish: "todos" },
      { japanese_advance: "友達", japanese_basic: "ともだち", spanish: "amigo" },
      {
        japanese_advance: "隣の人",
        japanese_basic: "となりのひと",
        spanish: "la persona de al lado",
      },
      {
        japanese_advance: "学校",
        japanese_basic: "がっこう",
        spanish: "escuela",
      },
      {
        japanese_advance: "事務室",
        japanese_basic: "じむしつ",
        spanish: "oficina",
      },
      {
        japanese_advance: "クラス",
        japanese_basic: "クラス",
        spanish: "clase, lección",
      },
      {
        japanese_advance: "教室",
        japanese_basic: "きょうしつ",
        spanish: "salón de clases",
      },
      {
        japanese_advance: "授業",
        japanese_basic: "じゅぎょう",
        spanish: "clase, lección escolar",
      },
      { japanese_advance: "椅子", japanese_basic: "いす", spanish: "silla" },
      {
        japanese_advance: "机",
        japanese_basic: "つくえ",
        spanish: "escritorio, mesa",
      },
      { japanese_advance: "鉛筆", japanese_basic: "えんぴつ", spanish: "lápiz" },
      {
        japanese_advance: "ペン",
        japanese_basic: "ペン",
        spanish: "pluma, bolígrafo",
      },
      {
        japanese_advance: "消しゴム",
        japanese_basic: "けしごむ",
        spanish: "goma de borrar",
      },
      {
        japanese_advance: "ノート",
        japanese_basic: "ノート",
        spanish: "cuaderno",
      },
      {
        japanese_advance: "携帯電話",
        japanese_basic: "けいたいでんわ",
        spanish: "teléfono móvil, celular",
      },
      {
        japanese_advance: "辞書",
        japanese_basic: "じしょ",
        spanish: "diccionario",
      },
      {
        japanese_advance: "教科書",
        japanese_basic: "きょうかしょ",
        spanish: "libro de texto",
      },
      { japanese_advance: "ページ", japanese_basic: "ページ", spanish: "página" },
      {
        japanese_advance: "コンピューター",
        japanese_basic: "コンピューター",
        spanish: "computadora",
      },
      {
        japanese_advance: "ホワイトボード",
        japanese_basic: "ホワイトボード",
        spanish: "pizarrón blanco",
      },
      {
        japanese_advance: "問題",
        japanese_basic: "もんだい",
        spanish: "pregunta, problema",
      },
      {
        japanese_advance: "答え",
        japanese_basic: "こたえ",
        spanish: "respuesta",
      },
      { japanese_advance: "番号", japanese_basic: "ばんごう", spanish: "número" },
      {
        japanese_advance: "丸",
        japanese_basic: "まる",
        spanish: "círculo, correcto",
      },
      {
        japanese_advance: "ばつ",
        japanese_basic: "ばつ",
        spanish: "cruz, incorrecto",
      },
      { japanese_advance: "例", japanese_basic: "れい", spanish: "ejemplo" },
      {
        japanese_advance: "会話(を)します",
        japanese_basic: "かいわ(を)します",
        spanish: "conversar",
      },
      {
        japanese_advance: "話します",
        japanese_basic: "はなします",
        spanish: "hablar",
      },
      {
        japanese_advance: "言います",
        japanese_basic: "いいます",
        spanish: "decir",
      },
      {
        japanese_advance: "聞きます",
        japanese_basic: "ききます",
        spanish: "escuchar, preguntar",
      },
      {
        japanese_advance: "見ます",
        japanese_basic: "みます",
        spanish: "ver, mirar",
      },
      {
        japanese_advance: "読みます",
        japanese_basic: "よみます",
        spanish: "leer",
      },
      {
        japanese_advance: "書きます",
        japanese_basic: "かきます",
        spanish: "escribir, dibujar",
      },
      {
        japanese_advance: "勉強(を)します",
        japanese_basic: "べんきょう(を)します",
        spanish: "estudiar",
      },
      {
        japanese_advance: "練習(を)します",
        japanese_basic: "れんしゅう(を)します",
        spanish: "practicar",
      },
      {
        japanese_advance: "予習",
        japanese_basic: "よしゅう",
        spanish: "preparación previa a la lección",
      },
      {
        japanese_advance: "復習",
        japanese_basic: "ふくしゅう",
        spanish: "repaso",
      },
      {
        japanese_advance: "宿題",
        japanese_basic: "しゅくだい",
        spanish: "tarea",
      },
      { japanese_advance: "試験", japanese_basic: "しけん", spanish: "examen" },
      {
        japanese_advance: "テスト",
        japanese_basic: "テスト",
        spanish: "prueba, test",
      },
      {
        japanese_advance: "質問(を)します",
        japanese_basic: "しつもん(を)します",
        spanish: "hacer una pregunta",
      },
      {
        japanese_advance: "説明(を)します",
        japanese_basic: "せつめい(を)します",
        spanish: "explicar",
      },
      {
        japanese_advance: "相談(を)します",
        japanese_basic: "そうだん(を)します",
        spanish: "consultar, discutir",
      },
      {
        japanese_advance: "チェック(を)します",
        japanese_basic: "チェック(を)します",
        spanish: "revisar, comprobar",
      },
      {
        japanese_advance: "コピー(を)します",
        japanese_basic: "コピー(を)します",
        spanish: "copiar",
      },
      {
        japanese_advance: "〜を教えてください",
        japanese_basic: "〜をおしえてください",
        spanish: "por favor, enséñeme / dígame",
      },
      {
        japanese_advance: "〜ってどういう意味ですか",
        japanese_basic: "〜ってどういういみですか",
        spanish: "¿qué significa ~?",
      },
      {
        japanese_advance: "〜を忘れました",
        japanese_basic: "〜をわすれました",
        spanish: "olvidé",
      },
      {
        japanese_advance: "〜を見せてください",
        japanese_basic: "〜をみせてください",
        spanish: "muéstreme por favor",
      },
      {
        japanese_advance: "〜を貸してください",
        japanese_basic: "〜をかしてください",
        spanish: "présteme por favor",
      },
      {
        japanese_advance: "休みます",
        japanese_basic: "やすみます",
        spanish: "descansar, faltar",
      },
      {
        japanese_advance: "まだです",
        japanese_basic: "まだです",
        spanish: "aún no",
      },
      {
        japanese_advance: "遅れます",
        japanese_basic: "おくれます",
        spanish: "llegar tarde, retrasarse",
      },
      {
        japanese_advance: "もう一度言ってください",
        japanese_basic: "もういちどいってください",
        spanish: "repita por favor",
      },
      {
        japanese_advance: "もう少しゆっくり言ってください",
        japanese_basic: "もうすこしゆっくりいってください",
        spanish: "por favor hable un poco más despacio",
      },
      {
        japanese_advance: "わかりました",
        japanese_basic: "わかりました",
        spanish: "Entendido",
      },
      {
        japanese_advance: "わかりません",
        japanese_basic: "わかりません",
        spanish: "No entendí",
      },
    ],
    "Marugoto 2": [
      {
        japanese_advance: "自己紹介",
        japanese_basic: "じこしょうかい",
        spanish: "autopresentación",
      },
      {
        japanese_advance: "自己紹介します",
        japanese_basic: "じこしょうかいします",
        spanish: "autopresentarse",
      },
      {
        japanese_advance: "〜と呼んでください",
        japanese_basic: "〜とよんでください",
        spanish: "por favor llámeme / por favor lea",
      },
      {
        japanese_advance: "あいさつ",
        japanese_basic: "あいさつ",
        spanish: "saludo",
      },
      { japanese_advance: "名前", japanese_basic: "なまえ", spanish: "nombre" },
      {
        japanese_advance: "名刺",
        japanese_basic: "めいし",
        spanish: "tarjeta de presentación",
      },
      {
        japanese_advance: "人",
        japanese_basic: "ひと",
        spanish: "persona, gente",
      },
      { japanese_advance: "私", japanese_basic: "わたし", spanish: "yo" },
      {
        japanese_advance: "私たち",
        japanese_basic: "わたしたち",
        spanish: "nosotros",
      },
      {
        japanese_advance: "あなた",
        japanese_basic: "あなた",
        spanish: "tú, usted",
      },
      { japanese_advance: "彼", japanese_basic: "かれ", spanish: "él" },
      { japanese_advance: "彼女", japanese_basic: "かのじょ", spanish: "ella" },
      {
        japanese_advance: "自分",
        japanese_basic: "じぶん",
        spanish: "uno mismo",
      },
      { japanese_advance: "友達", japanese_basic: "ともだち", spanish: "amigo" },
      {
        japanese_advance: "赤ちゃん",
        japanese_basic: "あかちゃん",
        spanish: "bebé",
      },
      {
        japanese_advance: "子ども",
        japanese_basic: "こども",
        spanish: "niño, hijo",
      },
      { japanese_advance: "若者", japanese_basic: "わかもの", spanish: "joven" },
      { japanese_advance: "大人", japanese_basic: "おとな", spanish: "adulto" },
      {
        japanese_advance: "お年寄り",
        japanese_basic: "おとしより",
        spanish: "persona mayor",
      },
      { japanese_advance: "男", japanese_basic: "おとこ", spanish: "hombre" },
      { japanese_advance: "女", japanese_basic: "おんな", spanish: "mujer" },
      {
        japanese_advance: "男の子",
        japanese_basic: "おとこのこ",
        spanish: "niño",
      },
      {
        japanese_advance: "女の子",
        japanese_basic: "おんなのこ",
        spanish: "niña",
      },
      {
        japanese_advance: "男の人",
        japanese_basic: "おとこのひと",
        spanish: "hombre (persona masculina)",
      },
      {
        japanese_advance: "女の人",
        japanese_basic: "おんなのひと",
        spanish: "mujer (persona femenina)",
      },
      {
        japanese_advance: "仕事",
        japanese_basic: "しごと",
        spanish: "trabajo, ocupación",
      },
      {
        japanese_advance: "医者",
        japanese_basic: "いしゃ",
        spanish: "médico, doctor",
      },
      {
        japanese_advance: "エンジニア",
        japanese_basic: "エンジニア",
        spanish: "ingeniero",
      },
      {
        japanese_advance: "会社員",
        japanese_basic: "かいしゃいん",
        spanish: "empleado de empresa",
      },
      {
        japanese_advance: "介護士",
        japanese_basic: "かいごし",
        spanish: "cuidador, trabajador de asistencia",
      },
      {
        japanese_advance: "学生",
        japanese_basic: "がくせい",
        spanish: "estudiante",
      },
      {
        japanese_advance: "看護師",
        japanese_basic: "かんごし",
        spanish: "enfermero/a",
      },
      {
        japanese_advance: "教師",
        japanese_basic: "きょうし",
        spanish: "profesor, maestro",
      },
      {
        japanese_advance: "公務員",
        japanese_basic: "こうむいん",
        spanish: "funcionario público",
      },
      {
        japanese_advance: "自営業",
        japanese_basic: "じえいぎょう",
        spanish: "autónomo, trabajador por cuenta propia",
      },
      {
        japanese_advance: "主婦",
        japanese_basic: "しゅふ",
        spanish: "ama de casa",
      },
      {
        japanese_advance: "農家",
        japanese_basic: "のうか",
        spanish: "agricultor, granjero",
      },
      {
        japanese_advance: "アルバイト",
        japanese_basic: "アルバイト",
        spanish: "trabajo de medio tiempo",
      },
      {
        japanese_advance: "パートタイムパート",
        japanese_basic: "パートタイムパート",
        spanish: "trabajo parcial (usado especialmente para amas de casa)",
      },
      {
        japanese_advance: "会社",
        japanese_basic: "かいしゃ",
        spanish: "empresa, compañía",
      },
      {
        japanese_advance: "学校",
        japanese_basic: "がっこう",
        spanish: "escuela",
      },
      {
        japanese_advance: "病院",
        japanese_basic: "びょういん",
        spanish: "hospital",
      },
      {
        japanese_advance: "〜で働いています",
        japanese_basic: "〜ではたらいています",
        spanish: "trabajo / estoy trabajando para",
      },
      {
        japanese_advance: "年金で生活しています",
        japanese_basic: "ねんきんでせいかつしています",
        spanish: "vivir de una pensión",
      },
      { japanese_advance: "家族", japanese_basic: "かぞく", spanish: "familia" },
      {
        japanese_advance: "〜に似ていますね",
        japanese_basic: "〜ににていますね",
        spanish: "se parece a",
      },
      {
        japanese_advance: "両親",
        japanese_basic: "りょうしん",
        spanish: "padres",
      },
      { japanese_advance: "父", japanese_basic: "ちち", spanish: "mi padre" },
      { japanese_advance: "母", japanese_basic: "はは", spanish: "mi madre" },
      {
        japanese_advance: "お父さん",
        japanese_basic: "おとうさん",
        spanish: "padre (de otra persona)",
      },
      {
        japanese_advance: "お母さん",
        japanese_basic: "おかあさん",
        spanish: "madre (de otra persona)",
      },
      {
        japanese_advance: "兄弟",
        japanese_basic: "きょうだい",
        spanish: "hermanos",
      },
      {
        japanese_advance: "兄",
        japanese_basic: "あに",
        spanish: "mi hermano mayor",
      },
      {
        japanese_advance: "姉",
        japanese_basic: "あね",
        spanish: "mi hermana mayor",
      },
      {
        japanese_advance: "弟",
        japanese_basic: "おとうと",
        spanish: "mi hermano menor",
      },
      {
        japanese_advance: "妹",
        japanese_basic: "いもうと",
        spanish: "mi hermana menor",
      },
      {
        japanese_advance: "お兄さん",
        japanese_basic: "おにいさん",
        spanish: "hermano mayor (de otra persona)",
      },
      {
        japanese_advance: "お姉さん",
        japanese_basic: "おねえさん",
        spanish: "hermana mayor (de otra persona)",
      },
      {
        japanese_advance: "弟さん",
        japanese_basic: "おとうとさん",
        spanish: "hermano menor (de otra persona)",
      },
      {
        japanese_advance: "妹さん",
        japanese_basic: "いもうとさん",
        spanish: "hermana menor (de otra persona)",
      },
      { japanese_advance: "祖父", japanese_basic: "そふ", spanish: "mi abuelo" },
      { japanese_advance: "祖母", japanese_basic: "そぼ", spanish: "mi abuela" },
      { japanese_advance: "夫", japanese_basic: "おっと", spanish: "mi esposo" },
      { japanese_advance: "妻", japanese_basic: "つま", spanish: "mi esposa" },
      {
        japanese_advance: "子ども",
        japanese_basic: "こども",
        spanish: "hijo, niño",
      },
      {
        japanese_advance: "お爺さん",
        japanese_basic: "おじいさん",
        spanish: "abuelo (de otra persona)",
      },
      {
        japanese_advance: "お婆さん",
        japanese_basic: "おばあさん",
        spanish: "abuela (de otra persona)",
      },
  
      {
        japanese_advance: "ご主人",
        japanese_basic: "ごしゅじん",
        spanish: "esposo (de otra persona)",
      },
      {
        japanese_advance: "奥さん",
        japanese_basic: "おくさん",
        spanish: "esposa (de otra persona)",
      },
      {
        japanese_advance: "お子さん",
        japanese_basic: "おこさん",
        spanish: "hijo (de otra persona)",
      },
      { japanese_advance: "孫", japanese_basic: "まご", spanish: "nieto" },
      {
        japanese_advance: "息子",
        japanese_basic: "むすこ",
        spanish: "hijo varón",
      },
      { japanese_advance: "娘", japanese_basic: "むすめ", spanish: "hija" },
      {
        japanese_advance: "ペット",
        japanese_basic: "ペット",
        spanish: "mascota",
      },
      {
        japanese_advance: "〜を飼っています",
        japanese_basic: "〜をかっています",
        spanish: "tener (una mascota)",
      },
      { japanese_advance: "犬", japanese_basic: "いぬ", spanish: "perro" },
      { japanese_advance: "猫", japanese_basic: "ねこ", spanish: "gato" },
      { japanese_advance: "鳥", japanese_basic: "とり", spanish: "pájaro" },
      { japanese_advance: "うさぎ", japanese_basic: "うさぎ", spanish: "conejo" },
      {
        japanese_advance: "金魚",
        japanese_basic: "きんぎょ",
        spanish: "pez dorado",
      },
      { japanese_advance: "国", japanese_basic: "くに", spanish: "país" },
      {
        japanese_advance: "外国",
        japanese_basic: "がいこく",
        spanish: "país extranjero",
      },
      {
        japanese_advance: "外国人",
        japanese_basic: "がいこくじん",
        spanish: "extranjero",
      },
      {
        japanese_advance: "日本人",
        japanese_basic: "にほんじん",
        spanish: "japonés (persona)",
      },
      {
        japanese_advance: "留学生",
        japanese_basic: "りゅうがくせい",
        spanish: "estudiante extranjero",
      },
      {
        japanese_advance: "〜人",
        japanese_basic: "〜じん",
        spanish: "sufijo para nacionalidad",
      },
      {
        japanese_advance: "言葉",
        japanese_basic: "ことば",
        spanish: "lengua, idioma, palabra",
      },
      {
        japanese_advance: "日本語",
        japanese_basic: "にほんご",
        spanish: "idioma japonés",
      },
      {
        japanese_advance: "英語",
        japanese_basic: "えいご",
        spanish: "idioma inglés",
      },
      {
        japanese_advance: "韓国語",
        japanese_basic: "かんこくご",
        spanish: "idioma coreano",
      },
      {
        japanese_advance: "中国語",
        japanese_basic: "ちゅうごくご",
        spanish: "idioma chino",
      },
      {
        japanese_advance: "ドイツ語",
        japanese_basic: "ドイツご",
        spanish: "idioma alemán",
      },
      {
        japanese_advance: "スペイン語",
        japanese_basic: "スペインご",
        spanish: "idioma español",
      },
      {
        japanese_advance: "フランス語",
        japanese_basic: "フランスご",
        spanish: "idioma francés",
      },
      {
        japanese_advance: "アラビア語",
        japanese_basic: "アラビアご",
        spanish: "idioma árabe",
      },
      {
        japanese_advance: "外国語",
        japanese_basic: "がいこくご",
        spanish: "idioma extranjero",
      },
      {
        japanese_advance: "〜ができます",
        japanese_basic: "〜ができます",
        spanish: "puedo hablar / puedo hacer ~",
      },
    ],
    "Marugoto 3": [
      {
        japanese_advance: "食べ物",
        japanese_basic: "たべもの",
        spanish: "comida, alimento",
      },
      {
        japanese_advance: "ご飯",
        japanese_basic: "ごはん／ライス",
        spanish: "arroz cocido",
      },
      {
        japanese_advance: "パン",
        japanese_basic: "パン",
        spanish: "pan",
      },
      {
        japanese_advance: "シリアル",
        japanese_basic: "シリアル",
        spanish: "cereal",
      },
      {
        japanese_advance: "ジャム",
        japanese_basic: "ジャム",
        spanish: "mermelada",
      },
      {
        japanese_advance: "バター",
        japanese_basic: "バター",
        spanish: "mantequilla",
      },
      {
        japanese_advance: "魚",
        japanese_basic: "さかな",
        spanish: "pescado",
      },
      {
        japanese_advance: "えび",
        japanese_basic: "えび",
        spanish: "camarón",
      },
      {
        japanese_advance: "かに",
        japanese_basic: "かに",
        spanish: "cangrejo",
      },
      {
        japanese_advance: "肉",
        japanese_basic: "にく",
        spanish: "carne",
      },
      {
        japanese_advance: "牛肉",
        japanese_basic: "ぎゅうにく／ビーフ",
        spanish: "carne de res",
      },
      {
        japanese_advance: "鶏肉",
        japanese_basic: "とりにく／チキン",
        spanish: "pollo",
      },
      {
        japanese_advance: "豚肉",
        japanese_basic: "ぶたにく／ポーク",
        spanish: "carne de cerdo",
      },
      {
        japanese_advance: "卵",
        japanese_basic: "たまご",
        spanish: "huevo",
      },
      {
        japanese_advance: "チーズ",
        japanese_basic: "チーズ",
        spanish: "queso",
      },
      {
        japanese_advance: "ヨーグルト",
        japanese_basic: "ヨーグルト",
        spanish: "yogur",
      },
      {
        japanese_advance: "野菜",
        japanese_basic: "やさい",
        spanish: "verdura",
      },
      {
        japanese_advance: "キャベツ",
        japanese_basic: "キャベツ",
        spanish: "col, repollo",
      },
      {
        japanese_advance: "きゅうり",
        japanese_basic: "きゅうり",
        spanish: "pepino",
      },
      {
        japanese_advance: "じゃがいも",
        japanese_basic: "じゃがいも",
        spanish: "papa",
      },
      {
        japanese_advance: "たまねぎ",
        japanese_basic: "たまねぎ",
        spanish: "cebolla",
      },
      {
        japanese_advance: "トマト",
        japanese_basic: "トマト",
        spanish: "jitomate",
      },
      {
        japanese_advance: "にんじん",
        japanese_basic: "にんじん",
        spanish: "zanahoria",
      },
      {
        japanese_advance: "レタス",
        japanese_basic: "レタス",
        spanish: "lechuga",
      },
      {
        japanese_advance: "果物",
        japanese_basic: "くだもの",
        spanish: "fruta",
      },
      {
        japanese_advance: "いちご",
        japanese_basic: "いちご",
        spanish: "fresa",
      },
      {
        japanese_advance: "すいか",
        japanese_basic: "すいか",
        spanish: "sandía",
      },
      {
        japanese_advance: "バナナ",
        japanese_basic: "バナナ",
        spanish: "plátano",
      },
      {
        japanese_advance: "ぶどう",
        japanese_basic: "ぶどう",
        spanish: "uva",
      },
      {
        japanese_advance: "みかん",
        japanese_basic: "みかん",
        spanish: "mandarina",
      },
      {
        japanese_advance: "りんご",
        japanese_basic: "りんご",
        spanish: "manzana",
      },
      {
        japanese_advance: "レモン",
        japanese_basic: "レモン",
        spanish: "limón",
      },
      {
        japanese_advance: "お菓子",
        japanese_basic: "おかし",
        spanish: "dulce, golosina",
      },
      {
        japanese_advance: "アイスクリーム",
        japanese_basic: "アイスクリーム",
        spanish: "helado",
      },
      {
        japanese_advance: "あめ",
        japanese_basic: "あめ",
        spanish: "dulce",
      },
      {
        japanese_advance: "クッキー",
        japanese_basic: "クッキー",
        spanish: "galleta",
      },
      {
        japanese_advance: "ケーキ",
        japanese_basic: "ケーキ",
        spanish: "pastel",
      },
      {
        japanese_advance: "チョコレート",
        japanese_basic: "チョコレート",
        spanish: "chocolate",
      },
      {
        japanese_advance: "砂糖",
        japanese_basic: "さとう",
        spanish: "azúcar",
      },
      {
        japanese_advance: "塩",
        japanese_basic: "しお",
        spanish: "sal",
      },
      {
        japanese_advance: "しょうゆ",
        japanese_basic: "しょうゆ",
        spanish: "salsa de soya",
      },
      {
        japanese_advance: "米",
        japanese_basic: "こめ",
        spanish: "arroz (grano crudo)",
      },
      {
        japanese_advance: "豆腐",
        japanese_basic: "とうふ",
        spanish: "tofu",
      },
      {
        japanese_advance: "納豆",
        japanese_basic: "なっとう",
        spanish: "soya fermentada",
      },
      {
        japanese_advance: "海苔",
        japanese_basic: "のり",
        spanish: "alga nori",
      },
      {
        japanese_advance: "わさび",
        japanese_basic: "わさび",
        spanish: "wasabi, rábano picante japonés",
      },
      {
        japanese_advance: "飲み物",
        japanese_basic: "のみもの",
        spanish: "bebida",
      },
      {
        japanese_advance: "お茶",
        japanese_basic: "おちゃ／ちゃ",
        spanish: "té japonés",
      },
      {
        japanese_advance: "紅茶",
        japanese_basic: "こうちゃ",
        spanish: "té negro",
      },
      {
        japanese_advance: "コーヒー",
        japanese_basic: "コーヒー",
        spanish: "café",
      },
      {
        japanese_advance: "牛乳",
        japanese_basic: "ぎゅうにゅう／ミルク",
        spanish: "leche",
      },
      {
        japanese_advance: "ジュース",
        japanese_basic: "ジュース",
        spanish: "jugo",
      },
      {
        japanese_advance: "コーラ",
        japanese_basic: "コーラ",
        spanish: "refresco de cola",
      },
      {
        japanese_advance: "オレンジジュース",
        japanese_basic: "オレンジジュース",
        spanish: "jugo de naranja",
      },
      {
        japanese_advance: "水",
        japanese_basic: "みず",
        spanish: "agua",
      },
      {
        japanese_advance: "お湯",
        japanese_basic: "おゆ",
        spanish: "agua caliente",
      },
      {
        japanese_advance: "お酒",
        japanese_basic: "おさけ／さけ",
        spanish: "sake, licor japonés",
      },
      {
        japanese_advance: "ワイン",
        japanese_basic: "ワイン",
        spanish: "vino",
      },
      {
        japanese_advance: "ビール",
        japanese_basic: "ビール",
        spanish: "cerveza",
      },
      {
        japanese_advance: "ウイスキー",
        japanese_basic: "ウイスキー",
        spanish: "whisky",
      },
      {
        japanese_advance: "日本酒",
        japanese_basic: "にほんしゅ",
        spanish: "sake, licor japonés",
      },
      {
        japanese_advance: "食器",
        japanese_basic: "しょっき",
        spanish: "vajilla, utensilios de mesa",
      },
      {
        japanese_advance: "グラス",
        japanese_basic: "グラス",
        spanish: "vaso vidrio",
      },
      {
        japanese_advance: "コップ",
        japanese_basic: "コップ",
        spanish: "vaso",
      },
      {
        japanese_advance: "フォーク",
        japanese_basic: "フォーク",
        spanish: "tenedor",
      },
      {
        japanese_advance: "スプーン",
        japanese_basic: "スプーン",
        spanish: "cuchara",
      },
      {
        japanese_advance: "ナイフ",
        japanese_basic: "ナイフ",
        spanish: "cuchillo",
      },
      {
        japanese_advance: "箸",
        japanese_basic: "はし",
        spanish: "palillos",
      },
      {
        japanese_advance: "皿",
        japanese_basic: "さら",
        spanish: "plato",
      },
      {
        japanese_advance: "茶碗",
        japanese_basic: "ちゃわん",
        spanish: "tazón de arroz",
      },
      {
        japanese_advance: "料理",
        japanese_basic: "りょうり",
        spanish: "platillo, cocina",
      },
      {
        japanese_advance: "カレー",
        japanese_basic: "カレー",
        spanish: "curry",
      },
      {
        japanese_advance: "サンドイッチ",
        japanese_basic: "サンドイッチ",
        spanish: "sándwich",
      },
      {
        japanese_advance: "サラダ",
        japanese_basic: "サラダ",
        spanish: "ensalada",
      },
      {
        japanese_advance: "スープ",
        japanese_basic: "スープ",
        spanish: "sopa",
      },
      {
        japanese_advance: "ステーキ",
        japanese_basic: "ステーキ",
        spanish: "bistec",
      },
      {
        japanese_advance: "スパゲティ",
        japanese_basic: "スパゲティ（パスタ)",
        spanish: "espagueti, pasta",
      },
      {
        japanese_advance: "チーズバーガー",
        japanese_basic: "チーズバーガー",
        spanish: "hamburguesa de queso",
      },
      {
        japanese_advance: "ハンバーガー",
        japanese_basic: "ハンバーガー",
        spanish: "hamburguesa",
      },
      {
        japanese_advance: "ピザ",
        japanese_basic: "ピザ",
        spanish: "pizza",
      },
      {
        japanese_advance: "フライドポテト",
        japanese_basic: "フライドポテト",
        spanish: "papas a la francesa",
      },
      {
        japanese_advance: "ホットドッグ",
        japanese_basic: "ホットドッグ",
        spanish: "hotdog",
      },
      {
        japanese_advance: "日本料理",
        japanese_basic: "にほんりょうり",
        spanish: "comida japonesa",
      },
      {
        japanese_advance: "料理",
        japanese_basic: "りょうり",
        spanish: "comida",
      },
      {
        japanese_advance: "おにぎり",
        japanese_basic: "おにぎり／おむすび",
        spanish: "bola de arroz",
      },
      {
        japanese_advance: "うどん",
        japanese_basic: "うどん",
        spanish: "udon",
      },
      {
        japanese_advance: "すし",
        japanese_basic: "おすし／すし",
        spanish: "sushi",
      },
      {
        japanese_advance: "さしみ",
        japanese_basic: "さしみ",
        spanish: "pescado crudo (sashimi)",
      },
      {
        japanese_advance: "そば",
        japanese_basic: "そば",
        spanish: "soba, fideos de trigo sarraceno",
      },
      {
        japanese_advance: "てんぷら",
        japanese_basic: "てんぷら",
        spanish: "tempura",
      },
      {
        japanese_advance: "弁当",
        japanese_basic: "べんとう",
        spanish: "bento, comida en caja",
      },
      {
        japanese_advance: "みそ汁",
        japanese_basic: "みそしる",
        spanish: "sopa de miso",
      },
      {
        japanese_advance: "やきそば",
        japanese_basic: "やきそば",
        spanish: "yakisoba",
      },
      {
        japanese_advance: "ラーメン",
        japanese_basic: "ラーメン",
        spanish: "ramen",
      },
      {
        japanese_advance: "店",
        japanese_basic: "みせ",
        spanish: "tienda, local",
      },
      {
        japanese_advance: "喫茶店",
        japanese_basic: "きっさてん",
        spanish: "cafetería",
      },
      {
        japanese_advance: "コーヒーショップ",
        japanese_basic: "コーヒーショップ",
        spanish: "cafetería",
      },
      {
        japanese_advance: "ファーストフード店",
        japanese_basic: "ファーストフードてん",
        spanish: "comida rápida",
      },
      {
        japanese_advance: "レストラン",
        japanese_basic: "レストラン",
        spanish: "restaurante",
      },
      {
        japanese_advance: "〜屋（さん）",
        japanese_basic: "〜や（さん）",
        spanish: "tienda de〜",
      },
      {
        japanese_advance: "メニュー",
        japanese_basic: "メニュー",
        spanish: "menú",
      },
      {
        japanese_advance: "食事",
        japanese_basic: "しょくじ",
        spanish: "comida",
      },
      {
        japanese_advance: "朝ご飯",
        japanese_basic: "あさごはん",
        spanish: "desayuno",
      },
      {
        japanese_advance: "昼ご飯",
        japanese_basic: "ひるごはん",
        spanish: "almuerzo",
      },
      {
        japanese_advance: "晩ご飯",
        japanese_basic: "ばんごはん",
        spanish: "cena",
      },
      {
        japanese_advance: "〜を食べます",
        japanese_basic: "〜をたべます",
        spanish: "comer〜",
      },
      {
        japanese_advance: "〜を飲みます",
        japanese_basic: "〜をのみます",
        spanish: "beber〜",
      },
      {
        japanese_advance: "好き（な）",
        japanese_basic: "すき（な）",
        spanish: "gustar",
      },
      {
        japanese_advance: "嫌い（な）",
        japanese_basic: "きらい（な）",
        spanish: "no gustar",
      },
      {
        japanese_advance: "おいしい",
        japanese_basic: "おいしい",
        spanish: "delicioso",
      },
      {
        japanese_advance: "高い",
        japanese_basic: "たかい",
        spanish: "caro, alto",
      },
      {
        japanese_advance: "早い",
        japanese_basic: "はやい",
        spanish: "rápido, temprano",
      },
      {
        japanese_advance: "まずい",
        japanese_basic: "まずい",
        spanish: "sabe mal",
      },
      {
        japanese_advance: "安い",
        japanese_basic: "やすい",
        spanish: "barato",
      },
      {
        japanese_advance: "遅い",
        japanese_basic: "おそい",
        spanish: "lento, tarde",
      },
      {
        japanese_advance: "甘い",
        japanese_basic: "あまい",
        spanish: "dulce",
      },
      {
        japanese_advance: "辛い",
        japanese_basic: "からい",
        spanish: "picante, salado",
      },
      {
        japanese_advance: "しょっぱい",
        japanese_basic: "しょっぱい",
        spanish: "salado",
      },
      {
        japanese_advance: "酸っぱい",
        japanese_basic: "すっぱい",
        spanish: "agrio",
      },
      {
        japanese_advance: "暖かい",
        japanese_basic: "あたたかい",
        spanish: "cálido",
      },
      {
        japanese_advance: "暑い",
        japanese_basic: "あつい",
        spanish: "caluroso",
      },
      {
        japanese_advance: "冷たい",
        japanese_basic: "つめたい",
        spanish: "frío",
      },
    ],
    "Marugoto 4": [
      {
        japanese_advance: "家",
        japanese_basic: "いえ",
        spanish: "casa",
      },
      {
        japanese_advance: "アパート",
        japanese_basic: "アパート",
        spanish: "departamento",
      },
      {
        japanese_advance: "一戸建て",
        japanese_basic: "いっこだて",
        spanish: "casa independiente",
      },
      {
        japanese_advance: "マンション",
        japanese_basic: "マンション",
        spanish: "condominio",
      },
      {
        japanese_advance: "部屋",
        japanese_basic: "へや",
        spanish: "habitación",
      },
      {
        japanese_advance: "台所",
        japanese_basic: "だいどころ",
        spanish: "cocina",
      },
      {
        japanese_advance: "お風呂",
        japanese_basic: "おふろ",
        spanish: "baño (tina)",
      },
      {
        japanese_advance: "トイレ",
        japanese_basic: "トイレ",
        spanish: "inodoro",
      },
      {
        japanese_advance: "居間",
        japanese_basic: "いま",
        spanish: "sala",
      },
      {
        japanese_advance: "庭",
        japanese_basic: "にわ",
        spanish: "jardín",
      },
      {
        japanese_advance: "窓",
        japanese_basic: "まど",
        spanish: "ventana",
      },
      {
        japanese_advance: "玄関",
        japanese_basic: "げんかん",
        spanish: "entrada principal",
      },
      {
        japanese_advance: "ベッドルーム",
        japanese_basic: "ベッドルーム",
        spanish: "dormitorio",
      },
      {
        japanese_advance: "階段",
        japanese_basic: "かいだん",
        spanish: "escalera",
      },
      {
        japanese_advance: "壁",
        japanese_basic: "かべ",
        spanish: "pared",
      },
      {
        japanese_advance: "ドア",
        japanese_basic: "ドア",
        spanish: "puerta",
      },
      {
        japanese_advance: "ベランダ",
        japanese_basic: "ベランダ",
        spanish: "balcón",
      },
      {
        japanese_advance: "廊下",
        japanese_basic: "ろうか",
        spanish: "pasillo",
      },
      {
        japanese_advance: "家具",
        japanese_basic: "かぐ",
        spanish: "muebles",
      },
      {
        japanese_advance: "いす",
        japanese_basic: "いす",
        spanish: "silla",
      },
      {
        japanese_advance: "ソファ",
        japanese_basic: "ソファ",
        spanish: "sofá",
      },
      {
        japanese_advance: "机",
        japanese_basic: "つくえ",
        spanish: "escritorio",
      },
      {
        japanese_advance: "テーブル",
        japanese_basic: "テーブル",
        spanish: "mesa",
      },
      {
        japanese_advance: "棚",
        japanese_basic: "たな",
        spanish: "repisa",
      },
      {
        japanese_advance: "本棚",
        japanese_basic: "ほんだな",
        spanish: "librero",
      },
      {
        japanese_advance: "ベッド",
        japanese_basic: "ベッド",
        spanish: "cama",
      },
      {
        japanese_advance: "カーテン",
        japanese_basic: "カーテン",
        spanish: "cortina",
      },
      {
        japanese_advance: "電気製品",
        japanese_basic: "でんきせいひん",
        spanish: "electrodoméstico",
      },
      {
        japanese_advance: "アイロン",
        japanese_basic: "アイロン",
        spanish: "plancha",
      },
      {
        japanese_advance: "洗濯機",
        japanese_basic: "せんたくき",
        spanish: "lavadora",
      },
      {
        japanese_advance: "掃除機",
        japanese_basic: "そうじき",
        spanish: "aspiradora",
      },
      {
        japanese_advance: "電子レンジ",
        japanese_basic: "でんしレンジ",
        spanish: "microondas",
      },
      {
        japanese_advance: "冷蔵庫",
        japanese_basic: "れいぞうこ",
        spanish: "refrigerador",
      },
      {
        japanese_advance: "エアコン",
        japanese_basic: "エアコン",
        spanish: "aire acondicionado",
      },
      {
        japanese_advance: "扇風機",
        japanese_basic: "せんぷうき",
        spanish: "ventilador",
      },
      {
        japanese_advance: "暖房",
        japanese_basic: "だんぼう",
        spanish: "calefacción",
      },
      {
        japanese_advance: "電気",
        japanese_basic: "でんき",
        spanish: "luz / electricidad",
      },
      {
        japanese_advance: "テレビ",
        japanese_basic: "テレビ",
        spanish: "televisión",
      },
      {
        japanese_advance: "電話",
        japanese_basic: "でんわ",
        spanish: "teléfono",
      },
      {
        japanese_advance: "ラジオ",
        japanese_basic: "ラジオ",
        spanish: "radio",
      },
      {
        japanese_advance: "物",
        japanese_basic: "もの",
        spanish: "objeto / cosa",
      },
      {
        japanese_advance: "絵",
        japanese_basic: "え",
        spanish: "cuadro / dibujo",
      },
      {
        japanese_advance: "写真",
        japanese_basic: "しゃしん",
        spanish: "fotografía",
      },
      {
        japanese_advance: "カレンダー",
        japanese_basic: "カレンダー",
        spanish: "calendario",
      },
      {
        japanese_advance: "時計",
        japanese_basic: "とけい",
        spanish: "reloj",
      },
      {
        japanese_advance: "カップ",
        japanese_basic: "カップ",
        spanish: "taza",
      },
      {
        japanese_advance: "人形",
        japanese_basic: "にんぎょう",
        spanish: "muñeca / figura",
      },
      {
        japanese_advance: "本",
        japanese_basic: "ほん",
        spanish: "libro",
      },
      {
        japanese_advance: "はこ",
        japanese_basic: "はこ",
        spanish: "caja",
      },
      {
        japanese_advance: "いえの近く",
        japanese_basic: "いえのちかく",
        spanish: "vecindario",
      },
      {
        japanese_advance: "近く",
        japanese_basic: "ちかく",
        spanish: "cercanías",
      },
      {
        japanese_advance: "公園",
        japanese_basic: "こうえん",
        spanish: "parque",
      },
      {
        japanese_advance: "デパート",
        japanese_basic: "デパート",
        spanish: "tienda departamental",
      },
      {
        japanese_advance: "レストラン",
        japanese_basic: "レストラン",
        spanish: "restaurante",
      },
      {
        japanese_advance: "押し入れ",
        japanese_basic: "おしいれ",
        spanish: "armario, closet",
      },
      {
        japanese_advance: "襖",
        japanese_basic: "ふすま",
        spanish: "puerta corrediza japonesa",
      },
      {
        japanese_advance: "床の間",
        japanese_basic: "とこのま",
        spanish: "altar decorativo",
      },
      {
        japanese_advance: "障子",
        japanese_basic: "しょうじ",
        spanish: "puerta de papel corrediza",
      },
      {
        japanese_advance: "畳",
        japanese_basic: "たたみ",
        spanish: "tatami (piso de paja)",
      },
      {
        japanese_advance: "和室",
        japanese_basic: "わしつ",
        spanish: "habitación de estilo japonés",
      },
      {
        japanese_advance: "洋室",
        japanese_basic: "ようしつ",
        spanish: "habitación de estilo occidental",
      },
      {
        japanese_advance: "スリッパ",
        japanese_basic: "スリッパ",
        spanish: "pantufla",
      },
      {
        japanese_advance: "布団",
        japanese_basic: "ふとん",
        spanish: "colchón japonés",
      },
      {
        japanese_advance: "座布団",
        japanese_basic: "ざぶとん",
        spanish: "cojín de piso",
      },
      {
        japanese_advance: "明るい",
        japanese_basic: "あかるい",
        spanish: "luminoso",
      },
      {
        japanese_advance: "新しい",
        japanese_basic: "あたらしい",
        spanish: "nuevo",
      },
      {
        japanese_advance: "大きい",
        japanese_basic: "おおきい",
        spanish: "grande",
      },
      {
        japanese_advance: "暗い",
        japanese_basic: "くらい",
        spanish: "oscuro",
      },
      {
        japanese_advance: "古い",
        japanese_basic: "ふるい",
        spanish: "viejo",
      },
      {
        japanese_advance: "小さい",
        japanese_basic: "ちいさい",
        spanish: "pequeño",
      },
      {
        japanese_advance: "きれい（な）",
        japanese_basic: "きれい（な）",
        spanish: "bonito / limpio",
      },
      {
        japanese_advance: "広い",
        japanese_basic: "ひろい",
        spanish: "amplio",
      },
      {
        japanese_advance: "いい",
        japanese_basic: "いい",
        spanish: "bueno",
      },
      {
        japanese_advance: "汚い",
        japanese_basic: "きたない",
        spanish: "sucio",
      },
      {
        japanese_advance: "狭い",
        japanese_basic: "せまい",
        spanish: "estrecho",
      },
    ],
    "Marugoto 5": [
      {
        japanese_advance: "生活",
        japanese_basic: "せいかつ",
        spanish: "vida diaria",
      },
      {
        japanese_advance: "一日の活動",
        japanese_basic: "いちにちのかつどう",
        spanish: "actividades diarias",
      },
      {
        japanese_advance: "起きます",
        japanese_basic: "おきます",
        spanish: "levantarse",
      },
      {
        japanese_advance: "寝ます",
        japanese_basic: "ねます",
        spanish: "acostarse",
      },
      {
        japanese_advance: "シャワーを浴びます",
        japanese_basic: "シャワーをあびます",
        spanish: "ducharse",
      },
      {
        japanese_advance: "お風呂に入ります",
        japanese_basic: "おふろにはいります",
        spanish: "bañarse",
      },
      {
        japanese_advance: "顔を洗います",
        japanese_basic: "かおをあらいます",
        spanish: "lavar la cara",
      },
      {
        japanese_advance: "歯を磨きます",
        japanese_basic: "はをみがきます",
        spanish: "cepillar los dientes",
      },
      {
        japanese_advance: "お化粧（を）します",
        japanese_basic: "おけしょう（を）します",
        spanish: "maquillarse",
      },
      {
        japanese_advance: "ひげを剃ります",
        japanese_basic: "ひげをそります",
        spanish: "afeitarse",
      },
      {
        japanese_advance: "服を着ます",
        japanese_basic: "ふくをきます",
        spanish: "vestirse",
      },
      {
        japanese_advance: "服を脱ぎます",
        japanese_basic: "ふくをぬぎます",
        spanish: "desvestirse",
      },
      {
        japanese_advance: "〜に行きます",
        japanese_basic: "〜にいきます",
        spanish: "ir a〜",
      },
      {
        japanese_advance: "家に帰ります",
        japanese_basic: "うちにかえります",
        spanish: "volver a casa",
      },
      {
        japanese_advance: "会社",
        japanese_basic: "かいしゃ",
        spanish: "empresa",
      },
      {
        japanese_advance: "学校",
        japanese_basic: "がっこう",
        spanish: "escuela",
      },
      {
        japanese_advance: "仕事（を）します",
        japanese_basic: "しごと（を）します",
        spanish: "trabajar",
      },
      {
        japanese_advance: "勉強（を）します",
        japanese_basic: "べんきょう（を）します",
        spanish: "estudiar",
      },
      {
        japanese_advance: "残業（を）します",
        japanese_basic: "ざんぎょう（を）します",
        spanish: "hacer horas extra",
      },
      {
        japanese_advance: "アルバイト（を）します",
        japanese_basic: "アルバイト（を）します",
        spanish: "trabajo de medio tiempo",
      },
      {
        japanese_advance: "朝／昼／晩ご飯を食べます",
        japanese_basic: "あさ／ひる／ばんごはんをたべます",
        spanish: "tener desayuno, comida, cena",
      },
      {
        japanese_advance: "食事（を）します",
        japanese_basic: "しょくじ（を）します",
        spanish: "tener una comida",
      },
      {
        japanese_advance: "買い物（を）します",
        japanese_basic: "かいもの（を）します",
        spanish: "ir de compras",
      },
      {
        japanese_advance: "洗濯（を）します",
        japanese_basic: "せんたく（を）します",
        spanish: "lavar la ropa",
      },
      {
        japanese_advance: "掃除（を）します",
        japanese_basic: "そうじ（を）します",
        spanish: "limpiar",
      },
      {
        japanese_advance: "料理（を）します",
        japanese_basic: "りょうり（を）します",
        spanish: "cocinar",
      },
      {
        japanese_advance: "家事（を）します",
        japanese_basic: "かじ（を）します",
        spanish: "hacer tareas domésticas",
      },
      {
        japanese_advance: "片づけます",
        japanese_basic: "かたづけます",
        spanish: "ordenar",
      },
      {
        japanese_advance: "手伝います",
        japanese_basic: "てつだいます",
        spanish: "ayudar",
      },
      {
        japanese_advance: "〜の世話をします",
        japanese_basic: "〜のせわをします",
        spanish: "cuidar de 〜",
      },
      {
        japanese_advance: "遊びます",
        japanese_basic: "あそびます",
        spanish: "jugar",
      },
      {
        japanese_advance: "休みます",
        japanese_basic: "やすみます",
        spanish: "descansar",
      },
      {
        japanese_advance: "ゆっくりします",
        japanese_basic: "ゆっくりします",
        spanish: "relajarse",
      },
      {
        japanese_advance: "メール（を）します",
        japanese_basic: "メール（を）します",
        spanish: "enviar correo",
      },
      {
        japanese_advance: "インターネット（を）します",
        japanese_basic: "インターネット（を）します",
        spanish: "usar internet",
      },
      {
        japanese_advance: "ゲーム（を）します",
        japanese_basic: "ゲーム（を）します",
        spanish: "jugar videojuegos",
      },
      {
        japanese_advance: "お祈り（を）します",
        japanese_basic: "おいのり（を）します",
        spanish: "rezar",
      },
      {
        japanese_advance: "電話（を）します／かけます",
        japanese_basic: "でんわ（を）します／かけます",
        spanish: "llamar por teléfono",
      },
      {
        japanese_advance: "たばこを吸います",
        japanese_basic: "たばこをすいます",
        spanish: "fumar",
      },
      {
        japanese_advance: "運動（を）します",
        japanese_basic: "うんどう（を）します",
        spanish: "hacer ejercicio",
      },
      {
        japanese_advance: "散歩（を）します",
        japanese_basic: "さんぽ（を）します",
        spanish: "pasear",
      },
      {
        japanese_advance: "ヨガ（を）します",
        japanese_basic: "ヨガ（を）します",
        spanish: "hacer yoga",
      },
      {
        japanese_advance: "友達が来ます",
        japanese_basic: "ともだちがきます",
        spanish: "viene un amigo",
      },
      {
        japanese_advance: "〜とおしゃべり（を）します",
        japanese_basic: "〜とおしゃべり（を）します",
        spanish: "chatear con〜",
      },
      {
        japanese_advance: "新聞を読みます",
        japanese_basic: "しんぶんをよみます",
        spanish: "leer periódico",
      },
      {
        japanese_advance: "本を読みます",
        japanese_basic: "ほんをよみます",
        spanish: "leer libro",
      },
      {
        japanese_advance: "雑誌",
        japanese_basic: "ざっし",
        spanish: "revista",
      },
      {
        japanese_advance: "テレビを見ます",
        japanese_basic: "テレビをみます",
        spanish: "ver televisión",
      },
      {
        japanese_advance: "音楽を聞きます",
        japanese_basic: "おんがくをききます",
        spanish: "escuchar música",
      },
      {
        japanese_advance: "日記を書きます",
        japanese_basic: "にっきをかきます",
        spanish: "escribir diario",
      },
      {
        japanese_advance: "忙しい",
        japanese_basic: "いそがしい",
        spanish: "ocupado",
      },
      {
        japanese_advance: "眠い",
        japanese_basic: "ねむい",
        spanish: "tener sueño",
      },
      {
        japanese_advance: "暇（な）",
        japanese_basic: "ひま（な）",
        spanish: "libre",
      },
      {
        japanese_advance: "コンサート",
        japanese_basic: "コンサート",
        spanish: "concierto",
      },
      {
        japanese_advance: "テニス",
        japanese_basic: "テニス",
        spanish: "tenis",
      },
      {
        japanese_advance: "博物館",
        japanese_basic: "はくぶつかん",
        spanish: "museo",
      },
      {
        japanese_advance: "美術館",
        japanese_basic: "びじゅつかん",
        spanish: "museo de arte",
      },
      {
        japanese_advance: "病院",
        japanese_basic: "びょういん",
        spanish: "hospital",
      },
      {
        japanese_advance: "誕生日",
        japanese_basic: "たんじょうび",
        spanish: "cumpleaños",
      },
      {
        japanese_advance: "バースデー",
        japanese_basic: "バースデー",
        spanish: "cumpleaños",
      },
      {
        japanese_advance: "パーティー",
        japanese_basic: "パーティー",
        spanish: "fiesta",
      },
      {
        japanese_advance: "〜をあげます",
        japanese_basic: "〜をあげます",
        spanish: "dar〜",
      },
      {
        japanese_advance: "〜をもらいます",
        japanese_basic: "〜をもらいます",
        spanish: "recibir〜",
      },
      {
        japanese_advance: "カード",
        japanese_basic: "カード",
        spanish: "tarjeta",
      },
      {
        japanese_advance: "ケーキ",
        japanese_basic: "ケーキ",
        spanish: "pastel",
      },
      {
        japanese_advance: "プレゼント",
        japanese_basic: "プレゼント",
        spanish: "regalo",
      },
    ],
  
    "Marugoto 6": [
      {
        japanese_advance: "休みの日",
        japanese_basic: "やすみのひ",
        spanish: "día libre",
      },
      {
        japanese_advance: "趣味",
        japanese_basic: "しゅみ",
        spanish: "pasatiempo",
      },
      {
        japanese_advance: "映画",
        japanese_basic: "えいが",
        spanish: "película",
      },
      {
        japanese_advance: "アクション",
        japanese_basic: "アクション",
        spanish: "acción (pelicula)",
      },
      {
        japanese_advance: "アニメ",
        japanese_basic: "アニメ",
        spanish: "anime",
      },
      {
        japanese_advance: "コメディ",
        japanese_basic: "コメディ",
        spanish: "comedia",
      },
      {
        japanese_advance: "ホラー",
        japanese_basic: "ホラー",
        spanish: "terror",
      },
      {
        japanese_advance: "恋愛",
        japanese_basic: "れんあい",
        spanish: "romántico",
      },
      {
        japanese_advance: "読書",
        japanese_basic: "どくしょ",
        spanish: "lectura",
      },
      {
        japanese_advance: "小説",
        japanese_basic: "しょうせつ",
        spanish: "novela",
      },
      {
        japanese_advance: "文学",
        japanese_basic: "ぶんがく",
        spanish: "literatura",
      },
      {
        japanese_advance: "マンガ",
        japanese_basic: "マンガ",
        spanish: "cómic",
      },
      {
        japanese_advance: "エスエフ SF",
        japanese_basic: "エスエフ",
        spanish: "ciencia ficción",
      },
      {
        japanese_advance: "ファンタジー",
        japanese_basic: "ファンタジー",
        spanish: "fantasía",
      },
      {
        japanese_advance: "ミステリー",
        japanese_basic: "ミステリー",
        spanish: "misterio",
      },
      {
        japanese_advance: "スポーツ",
        japanese_basic: "スポーツ",
        spanish: "deportes",
      },
      {
        japanese_advance: "ゴルフ",
        japanese_basic: "ゴルフ",
        spanish: "golf",
      },
      {
        japanese_advance: "サッカー",
        japanese_basic: "サッカー",
        spanish: "fútbol",
      },
      {
        japanese_advance: "柔道",
        japanese_basic: "じゅうどう",
        spanish: "judo",
      },
      {
        japanese_advance: "ジョギング",
        japanese_basic: "ジョギング",
        spanish: "trotar",
      },
      {
        japanese_advance: "水泳",
        japanese_basic: "すいえい",
        spanish: "natación",
      },
      {
        japanese_advance: "スケート",
        japanese_basic: "スケート",
        spanish: "patinaje",
      },
      {
        japanese_advance: "卓球／ピンポン",
        japanese_basic: "たっきゅう／ピンポン",
        spanish: "tenis de mesa",
      },
      {
        japanese_advance: "テニス",
        japanese_basic: "テニス",
        spanish: "tenis",
      },
      {
        japanese_advance: "バスケットボール",
        japanese_basic: "バスケットボール",
        spanish: "baloncesto",
      },
      {
        japanese_advance: "野球",
        japanese_basic: "やきゅう",
        spanish: "béisbol",
      },
      {
        japanese_advance: "音楽",
        japanese_basic: "おんがく",
        spanish: "música",
      },
      {
        japanese_advance: "クラシック",
        japanese_basic: "クラシック",
        spanish: "clásica",
      },
      {
        japanese_advance: "ジャズ",
        japanese_basic: "ジャズ",
        spanish: "jazz",
      },
      {
        japanese_advance: "Jポップ",
        japanese_basic: "Jポップ",
        spanish: "J-pop",
      },
      {
        japanese_advance: "ロック",
        japanese_basic: "ロック",
        spanish: "rock",
      },
      {
        japanese_advance: "歌",
        japanese_basic: "うた",
        spanish: "canción",
      },
      {
        japanese_advance: "歌います",
        japanese_basic: "うたいます",
        spanish: "cantar",
      },
      {
        japanese_advance: "カラオケ",
        japanese_basic: "カラオケ",
        spanish: "karaoke",
      },
      {
        japanese_advance: "ギター",
        japanese_basic: "ギター",
        spanish: "guitarra",
      },
      {
        japanese_advance: "ピアノを弾きます",
        japanese_basic: "ピアノをひきます",
        spanish: "tocar piano",
      },
      {
        japanese_advance: "ギターを弾きます",
        japanese_basic: "ギターひをきます",
        spanish: "tocar guitarra",
      },
      {
        japanese_advance: "ダンス",
        japanese_basic: "ダンス",
        spanish: "danza",
      },
      {
        japanese_advance: "踊ります",
        japanese_basic: "おどります",
        spanish: "bailar",
      },
      {
        japanese_advance: "そのほか",
        japanese_basic: "そのほか",
        spanish: "otros",
      },
      {
        japanese_advance: "絵（を描きます）",
        japanese_basic: "え（をかきます）",
        spanish: "dibujar, pintar",
      },
      {
        japanese_advance: "外国語／〜語",
        japanese_basic: "がいこくご／〜ご",
        spanish: "idioma extranjero",
      },
      {
        japanese_advance: "キャンプ（をします）",
        japanese_basic: "キャンプ（をします）",
        spanish: "acampar",
      },
      {
        japanese_advance: "カメラ",
        japanese_basic: "カメラ",
        spanish: "camara",
      },
      {
        japanese_advance: "ゲーム",
        japanese_basic: "ゲーム",
        spanish: "videojuegos",
      },
      {
        japanese_advance: "写真（を撮ります）",
        japanese_basic: "しゃしん(をとります）",
        spanish: "tomar fotos",
      },
      {
        japanese_advance: "釣り（をします）",
        japanese_basic: "つり（をします）",
        spanish: "pescar",
      },
      {
        japanese_advance: "バーベキュー",
        japanese_basic: "バーベキュー",
        spanish: "barbacoa",
      },
      {
        japanese_advance: "山登り（をします）",
        japanese_basic: "やまのぼり（をします）",
        spanish: "montañismo",
      },
      {
        japanese_advance: "伝統文化",
        japanese_basic: "でんとうぶんか",
        spanish: "cultura tradicional",
      },
      {
        japanese_advance: "生け花",
        japanese_basic: "いけばな",
        spanish: "ikebana",
      },
      {
        japanese_advance: "折り紙",
        japanese_basic: "おりがみ",
        spanish: "origami",
      },
      {
        japanese_advance: "茶道",
        japanese_basic: "さどう",
        spanish: "ceremonia del té",
      },
      {
        japanese_advance: "俳句",
        japanese_basic: "はいく",
        spanish: "haiku",
      },
      {
        japanese_advance: "盆栽",
        japanese_basic: "ぼんさい",
        spanish: "bonsái",
      },
      {
        japanese_advance: "忙しい",
        japanese_basic: "いそがしい",
        spanish: "ocupado",
      },
      {
        japanese_advance: "嬉しい",
        japanese_basic: "うれしい",
        spanish: "feliz",
      },
      {
        japanese_advance: "美味しい",
        japanese_basic: "おいしい",
        spanish: "delicioso",
      },
      {
        japanese_advance: "面白い",
        japanese_basic: "おもしろい",
        spanish: "interesante",
      },
      {
        japanese_advance: "悲しい",
        japanese_basic: "かなしい",
        spanish: "triste",
      },
      {
        japanese_advance: "（人が）多い",
        japanese_basic: "（ひとが）おおい",
        spanish: "haber muchas personas",
      },
      {
        japanese_advance: "怖い",
        japanese_basic: "こわい",
        spanish: "miedo",
      },
      {
        japanese_advance: "素晴らしい",
        japanese_basic: "すばらしい",
        spanish: "maravilloso",
      },
      {
        japanese_advance: "楽しい",
        japanese_basic: "たのしい",
        spanish: "divertido",
      },
      {
        japanese_advance: "つまらない",
        japanese_basic: "つまらない",
        spanish: "aburrido",
      },
      {
        japanese_advance: "長い",
        japanese_basic: "ながい",
        spanish: "largo, tardado",
      },
      {
        japanese_advance: "優しい",
        japanese_basic: "やさしい",
        spanish: "amable",
      },
      {
        japanese_advance: "暖かい",
        japanese_basic: "あたたかい",
        spanish: "cálido",
      },
      {
        japanese_advance: "暑い",
        japanese_basic: "あつい",
        spanish: "caluroso",
      },
      {
        japanese_advance: "寒い",
        japanese_basic: "さむい",
        spanish: "frío",
      },
      {
        japanese_advance: "涼しい",
        japanese_basic: "すずしい",
        spanish: "fresco",
      },
      {
        japanese_advance: "綺麗（な）",
        japanese_basic: "きれい（な）",
        spanish: "hermoso",
      },
      {
        japanese_advance: "好き（な）",
        japanese_basic: "すき（な）",
        spanish: "gustar",
      },
      {
        japanese_advance: "大変（な）",
        japanese_basic: "たいへん（な）",
        spanish: "difícil, terrible",
      },
      {
        japanese_advance: "疲れます",
        japanese_basic: "つかれます",
        spanish: "cansarse",
      },
      {
        japanese_advance: "難しい",
        japanese_basic: "むずかしい",
        spanish: "difícil",
      },
      {
        japanese_advance: "イベント",
        japanese_basic: "イベント",
        spanish: "evento",
      },
      {
        japanese_advance: "歌舞伎",
        japanese_basic: "かぶき",
        spanish: "kabuki",
      },
      {
        japanese_advance: "着物",
        japanese_basic: "きもの",
        spanish: "kimono",
      },
      {
        japanese_advance: "相撲",
        japanese_basic: "すもう",
        spanish: "sumo",
      },
      {
        japanese_advance: "太鼓",
        japanese_basic: "たいこ",
        spanish: "taiko, tambor",
      },
      {
        japanese_advance: "花火",
        japanese_basic: "はなび",
        spanish: "fuegos artificiales",
      },
      {
        japanese_advance: "花火大会",
        japanese_basic: "はなびたいかい",
        spanish: "festival de fuegos artificiales",
      },
      {
        japanese_advance: "祭り",
        japanese_basic: "まつり",
        spanish: "festival",
      },
      {
        japanese_advance: "コンサート",
        japanese_basic: "コンサート",
        spanish: "concierto",
      },
      {
        japanese_advance: "コンテスト",
        japanese_basic: "コンテスト",
        spanish: "concurso",
      },
      {
        japanese_advance: "ショー",
        japanese_basic: "ショー",
        spanish: "show",
      },
      {
        japanese_advance: "パーティー",
        japanese_basic: "パーティー",
        spanish: "fiesta",
      },
      {
        japanese_advance: "カレンダー",
        japanese_basic: "カレンダー",
        spanish: "calendario",
      },
      {
        japanese_advance: "チケット",
        japanese_basic: "チケット",
        spanish: "entrada, ticket",
      },
      {
        japanese_advance: "チラシ",
        japanese_basic: "チラシ",
        spanish: "folleto",
      },
      {
        japanese_advance: "パンフレット",
        japanese_basic: "パンフレット",
        spanish: "panfleto",
      },
      {
        japanese_advance: "ポスター",
        japanese_basic: "ポスター",
        spanish: "póster",
      },
      {
        japanese_advance: "出かけます",
        japanese_basic: "でかけます",
        spanish: "salir",
      },
      {
        japanese_advance: "友達に会います",
        japanese_basic: "ともだちにあいます",
        spanish: "encontrarse con amigos",
      },
      {
        japanese_advance: "季節のイベント",
        japanese_basic: "きせつのイベント",
        spanish: "evento estacional",
      },
      {
        japanese_advance: "お正月／正月",
        japanese_basic: "おしょうがつ／しょうがつ",
        spanish: "Año Nuevo",
      },
      {
        japanese_advance: "夏休み",
        japanese_basic: "なつやすみ",
        spanish: "vacaciones de verano",
      },
      {
        japanese_advance: "冬休み",
        japanese_basic: "ふゆやすみ",
        spanish: "vacaciones de invierno",
      },
      {
        japanese_advance: "ゴールデンウィーク",
        japanese_basic: "ゴールデンウィーク",
        spanish: "golden week",
      },
      {
        japanese_advance: "初詣",
        japanese_basic: "はつもうで",
        spanish: "primera visita al templo",
      },
      {
        japanese_advance: "雪祭り",
        japanese_basic: "ゆきまつり",
        spanish: "festival de nieve",
      },
      {
        japanese_advance: "花見会",
        japanese_basic: "はなみ",
        spanish: "hanami, cerezos",
      },
      {
        japanese_advance: "水泳",
        japanese_basic: "かいすいよく",
        spanish: "ir a nadar al mar",
      },
      {
        japanese_advance: "夏祭り",
        japanese_basic: "なつまつり",
        spanish: "festivale de verano",
      },
      {
        japanese_advance: "盆踊り",
        japanese_basic: "ぼんおどり",
        spanish: "festivale de danza",
      },
      {
        japanese_advance: "秋祭り",
        japanese_basic: "あきまつり",
        spanish: "festivale de otoño",
      },
      {
        japanese_advance: "ぶどう狩り",
        japanese_basic: "ぶどうがり",
        spanish: "cosecha de uvas",
      },
      {
        japanese_advance: "もみじ狩り",
        japanese_basic: "もみじがり",
        spanish: "caida de hojas de otoño",
      },
      {
        japanese_advance: "旅行",
        japanese_basic: "りょこう",
        spanish: "viaje",
      },
      {
        japanese_advance: "旅行（します）",
        japanese_basic: "りょこう（します）",
        spanish: "viajar",
      },
      {
        japanese_advance: "観光地",
        japanese_basic: "かんこうち",
        spanish: "lugar turístico",
      },
      {
        japanese_advance: "東京",
        japanese_basic: "とうきょう",
        spanish: "Tokio",
      },
      {
        japanese_advance: "日本",
        japanese_basic: "にほん／にっぽん",
        spanish: "Japón",
      },
      {
        japanese_advance: "富士山",
        japanese_basic: "ふじさん",
        spanish: "Monte Fuji",
      },
      {
        japanese_advance: "お寺",
        japanese_basic: "おてら／てら",
        spanish: "templo budista",
      },
      {
        japanese_advance: "神社",
        japanese_basic: "じんじゃ",
        spanish: "templo sintoista",
      },
      {
        japanese_advance: "お土産",
        japanese_basic: "おみやげ",
        spanish: "recuerdos, souvenirs",
      },
      {
        japanese_advance: "お寿司／寿司",
        japanese_basic: "おすし／すし",
        spanish: "sushi",
      },
      {
        japanese_advance: "天ぷら",
        japanese_basic: "てんぷら",
        spanish: "tempura",
      },
      {
        japanese_advance: "ホテル",
        japanese_basic: "ホテル",
        spanish: "hotel",
      },
      {
        japanese_advance: "旅館",
        japanese_basic: "りょかん",
        spanish: "posada, japanese inn",
      },
      {
        japanese_advance: "〜に泊まります",
        japanese_basic: "〜にとまります",
        spanish: "quedarse en〜 (hotel)",
      },
      {
        japanese_advance: "予約（をします）",
        japanese_basic: "よやく（をします）",
        spanish: "reservar",
      },
      {
        japanese_advance: "切符",
        japanese_basic: "きっぷ",
        spanish: "boleto, ticket",
      },
      {
        japanese_advance: "空港",
        japanese_basic: "くうこう",
        spanish: "aeropuerto",
      },
      {
        japanese_advance: "スーツケース",
        japanese_basic: "スーツケース",
        spanish: "maleta",
      },
      {
        japanese_advance: "荷物",
        japanese_basic: "にもつ",
        spanish: "maleta",
      },
      {
        japanese_advance: "地図",
        japanese_basic: "ちず",
        spanish: "mapa",
      },
      {
        japanese_advance: "パスポート",
        japanese_basic: "パスポート",
        spanish: "pasaporte",
      },
      {
        japanese_advance: "ビザ",
        japanese_basic: "ビザ",
        spanish: "visa",
      },
    ],
  
    "Marugoto 7": [
      {
        japanese_advance: "まち",
        japanese_basic: "まち",
        spanish: "ciudad, pueblo",
      },
      {
        japanese_advance: "のりもの",
        japanese_basic: "のりもの",
        spanish: "vehículo",
      },
      {
        japanese_advance: "自転車",
        japanese_basic: "じてんしゃ",
        spanish: "bicicleta",
      },
      {
        japanese_advance: "バイク",
        japanese_basic: "バイク",
        spanish: "motocicleta",
      },
      { japanese_advance: "車", japanese_basic: "くるま", spanish: "auto" },
      {
        japanese_advance: "タクシー",
        japanese_basic: "タクシー",
        spanish: "taxi",
      },
      { japanese_advance: "バス", japanese_basic: "バス", spanish: "autobús" },
      { japanese_advance: "電車", japanese_basic: "でんしゃ", spanish: "tren" },
      {
        japanese_advance: "地下鉄",
        japanese_basic: "ちかてつ",
        spanish: "metro",
      },
      {
        japanese_advance: "モノレール",
        japanese_basic: "モノレール",
        spanish: "monorriel",
      },
      {
        japanese_advance: "新幹線",
        japanese_basic: "しんかんせん",
        spanish: "tren bala",
      },
      {
        japanese_advance: "飛行機",
        japanese_basic: "ひこうき",
        spanish: "avión",
      },
      { japanese_advance: "船", japanese_basic: "ふね", spanish: "barco" },
      {
        japanese_advance: "歩いて",
        japanese_basic: "あるいて",
        spanish: "a pie",
      },
      {
        japanese_advance: "救急車",
        japanese_basic: "きゅうきゅうしゃ",
        spanish: "ambulancia",
      },
      {
        japanese_advance: "パトカー",
        japanese_basic: "パトカー",
        spanish: "patrulla",
      },
      {
        japanese_advance: "〜に乗ります",
        japanese_basic: "〜にのります",
        spanish: "subir a",
      },
      {
        japanese_advance: "〜を降ります",
        japanese_basic: "〜をおります",
        spanish: "bajar de",
      },
      {
        japanese_advance: "〜で行きます",
        japanese_basic: "〜でいきます",
        spanish: "ir en",
      },
      {
        japanese_advance: "曲がります",
        japanese_basic: "まがります",
        spanish: "girar",
      },
      {
        japanese_advance: "止まります",
        japanese_basic: "とまります",
        spanish: "detenerse",
      },
      {
        japanese_advance: "歩きます",
        japanese_basic: "あるきます",
        spanish: "caminar",
      },
      {
        japanese_advance: "交通",
        japanese_basic: "こうつう",
        spanish: "tráfico",
      },
      { japanese_advance: "乗り場", japanese_basic: "のりば", spanish: "parada" },
      { japanese_advance: "駅", japanese_basic: "えき", spanish: "estación" },
      {
        japanese_advance: "空港",
        japanese_basic: "くうこう",
        spanish: "aeropuerto",
      },
      {
        japanese_advance: "入口",
        japanese_basic: "いりぐち",
        spanish: "entrada",
      },
      { japanese_advance: "出口", japanese_basic: "でぐち", spanish: "salida" },
      {
        japanese_advance: "北口",
        japanese_basic: "きたぐち",
        spanish: "salida norte",
      },
      {
        japanese_advance: "南口",
        japanese_basic: "みなみぐち",
        spanish: "salida sur",
      },
      {
        japanese_advance: "西口",
        japanese_basic: "にしぐち",
        spanish: "salida oeste",
      },
      {
        japanese_advance: "東口",
        japanese_basic: "ひがしぐち",
        spanish: "salida este",
      },
      { japanese_advance: "左", japanese_basic: "ひだり", spanish: "izquierda" },
      { japanese_advance: "右", japanese_basic: "みぎ", spanish: "derecha" },
      {
        japanese_advance: "まっすぐ",
        japanese_basic: "まっすぐ",
        spanish: "recto",
      },
      {
        japanese_advance: "駐車場",
        japanese_basic: "ちゅうしゃじょう",
        spanish: "estacionamiento",
      },
      {
        japanese_advance: "空車",
        japanese_basic: "くうしゃ",
        spanish: "taxi libre, coche vacío",
      },
      { japanese_advance: "通り", japanese_basic: "とおり", spanish: "calle" },
      {
        japanese_advance: "信号",
        japanese_basic: "しんごう",
        spanish: "semáforo",
      },
      { japanese_advance: "道", japanese_basic: "みち", spanish: "camino" },
      { japanese_advance: "切符", japanese_basic: "きっぷ", spanish: "boleto" },
      { japanese_advance: "荷物", japanese_basic: "にもつ", spanish: "equipaje" },
      { japanese_advance: "地図", japanese_basic: "ちず", spanish: "mapa" },
      {
        japanese_advance: "運転手",
        japanese_basic: "うんてんしゅ",
        spanish: "conductor",
      },
      {
        japanese_advance: "駅員",
        japanese_basic: "えきいん",
        spanish: "empleado de estación",
      },
      {
        japanese_advance: "警察官",
        japanese_basic: "けいさつかん",
        spanish: "policía",
      },
      { japanese_advance: "近い", japanese_basic: "ちかい", spanish: "cerca" },
      { japanese_advance: "遠い", japanese_basic: "とおい", spanish: "lejos" },
      { japanese_advance: "速い", japanese_basic: "はやい", spanish: "rápido" },
      { japanese_advance: "遅い", japanese_basic: "おそい", spanish: "lento" },
      {
        japanese_advance: "便利（な）",
        japanese_basic: "べんり（な）",
        spanish: "conveniente (fechas)",
      },
      {
        japanese_advance: "不便（な）",
        japanese_basic: "ふべん（な）",
        spanish: "inconveniente (fechas)",
      },
      { japanese_advance: "安い", japanese_basic: "やすい", spanish: "barato" },
      {
        japanese_advance: "高い",
        japanese_basic: "たかい",
        spanish: "caro, alto",
      },
      {
        japanese_advance: "楽（な）",
        japanese_basic: "らく（な）",
        spanish: "fácil, cómodo",
      },
      {
        japanese_advance: "疲れます",
        japanese_basic: "つかれます",
        spanish: "cansarse",
      },
      {
        japanese_advance: "建物",
        japanese_basic: "たてもの",
        spanish: "edificio, lugar",
      },
      { japanese_advance: "場所", japanese_basic: "ばしょ", spanish: "lugar" },
      {
        japanese_advance: "お寺",
        japanese_basic: "おてら",
        spanish: "templo (budista)",
      },
      {
        japanese_advance: "神社",
        japanese_basic: "じんじゃ",
        spanish: "santuario, templo (shintoista)",
      },
      {
        japanese_advance: "教会",
        japanese_basic: "きょうかい",
        spanish: "iglesia",
      },
      {
        japanese_advance: "モスク",
        japanese_basic: "モスク",
        spanish: "mezquita",
      },
      {
        japanese_advance: "学校",
        japanese_basic: "がっこう",
        spanish: "escuela",
      },
      {
        japanese_advance: "会社",
        japanese_basic: "かいしゃ",
        spanish: "empresa",
      },
      {
        japanese_advance: "工場",
        japanese_basic: "こうじょう",
        spanish: "fábrica",
      },
      { japanese_advance: "銀行", japanese_basic: "ぎんこう", spanish: "banco" },
      {
        japanese_advance: "郵便局",
        japanese_basic: "ゆうびんきょく",
        spanish: "oficina postal",
      },
      {
        japanese_advance: "警察",
        japanese_basic: "けいさつ",
        spanish: "estación de policía",
      },
      {
        japanese_advance: "交番",
        japanese_basic: "こうばん",
        spanish: "caseta policial",
      },
      {
        japanese_advance: "病院",
        japanese_basic: "びょういん",
        spanish: "hospital",
      },
      { japanese_advance: "ホテル", japanese_basic: "ホテル", spanish: "hotel" },
      {
        japanese_advance: "喫茶店",
        japanese_basic: "きっさてん",
        spanish: "cafetería",
      },
      {
        japanese_advance: "レストラン",
        japanese_basic: "レストラン",
        spanish: "restaurante",
      },
      { japanese_advance: "公園", japanese_basic: "こうえん", spanish: "parque" },
      {
        japanese_advance: "動物園",
        japanese_basic: "どうぶつえん",
        spanish: "zoológico",
      },
      {
        japanese_advance: "映画館",
        japanese_basic: "えいがかん",
        spanish: "cine",
      },
      {
        japanese_advance: "図書館",
        japanese_basic: "としょかん",
        spanish: "biblioteca",
      },
      {
        japanese_advance: "博物館",
        japanese_basic: "はくぶつかん",
        spanish: "museo",
      },
      {
        japanese_advance: "美術館",
        japanese_basic: "びじゅつかん",
        spanish: "museo de arte",
      },
      {
        japanese_advance: "大使館",
        japanese_basic: "たいしかん",
        spanish: "embajada",
      },
      {
        japanese_advance: "店",
        japanese_basic: "みせ",
        spanish: "tienda, local",
      },
  
      {
        japanese_advance: "商店街",
        japanese_basic: "しょうてんがい",
        spanish: "zona comercial",
      },
      {
        japanese_advance: "コンビニ",
        japanese_basic: "コンビニ",
        spanish: "tienda de conveniencia",
      },
      {
        japanese_advance: "ショッピングセンター",
        japanese_basic: "ショッピングセンター",
        spanish: "centro comercial",
      },
      {
        japanese_advance: "デパート",
        japanese_basic: "デパート",
        spanish: "tienda departamental",
      },
      { japanese_advance: "ビル", japanese_basic: "ビル", spanish: "edificio" },
      {
        japanese_advance: "営業時間",
        japanese_basic: "えいぎょうじかん",
        spanish: "horario laboral",
      },
      {
        japanese_advance: "祝日",
        japanese_basic: "しゅくじつ",
        spanish: "vacaciones",
      },
      {
        japanese_advance: "平日",
        japanese_basic: "へいじつ",
        spanish: "día hábil",
      },
      {
        japanese_advance: "定休日",
        japanese_basic: "ていきゅうび",
        spanish: "día de descanso",
      },
      {
        japanese_advance: "新しい",
        japanese_basic: "あたらしい",
        spanish: "nuevo",
      },
      { japanese_advance: "古い", japanese_basic: "ふるい", spanish: "viejo" },
      {
        japanese_advance: "大きい",
        japanese_basic: "おおきい",
        spanish: "grande",
      },
      {
        japanese_advance: "小さい",
        japanese_basic: "ちいさい",
        spanish: "pequeño",
      },
      {
        japanese_advance: "高い",
        japanese_basic: "たかい",
        spanish: "alto, caro",
      },
      { japanese_advance: "低い", japanese_basic: "ひくい", spanish: "bajo" },
      {
        japanese_advance: "安全（な）",
        japanese_basic: "あんぜん（な）",
        spanish: "seguro",
      },
      {
        japanese_advance: "危ない",
        japanese_basic: "あぶない",
        spanish: "peligroso",
      },
      {
        japanese_advance: "危険（な）",
        japanese_basic: "きけん（な）",
        spanish: "riesgoso",
      },
      {
        japanese_advance: "静か（な）",
        japanese_basic: "しずか（な）",
        spanish: "tranquilo (lugar)",
      },
      {
        japanese_advance: "にぎやか（な）",
        japanese_basic: "にぎやか（な）",
        spanish: "concurrido, lleno (lugar)",
      },
      {
        japanese_advance: "有名（な）",
        japanese_basic: "ゆうめい（な）",
        spanish: "famoso",
      },
      {
        japanese_advance: "混んでいます",
        japanese_basic: "こんでいます",
        spanish: "lleno, concurrido (trafico)",
      },
    ],
    "Marugoto 8": [
      {
        japanese_advance: "買い物",
        japanese_basic: "かいもの",
        spanish: "compras",
      },
      {
        japanese_advance: "プレゼント",
        japanese_basic: "プレゼント",
        spanish: "regalo",
      },
      {
        japanese_advance: "おみやげ",
        japanese_basic: "おみやげ",
        spanish: "recuerdo",
      },
      {
        japanese_advance: "絵はがき",
        japanese_basic: "えはがき",
        spanish: "postal",
      },
      {
        japanese_advance: "ポストカード",
        japanese_basic: "ポストカード",
        spanish: "postal",
      },
      {
        japanese_advance: "かさ",
        japanese_basic: "かさ",
        spanish: "paraguas",
      },
      {
        japanese_advance: "カメラ",
        japanese_basic: "カメラ",
        spanish: "cámara",
      },
      {
        japanese_advance: "さいふ",
        japanese_basic: "さいふ",
        spanish: "cartera",
      },
      {
        japanese_advance: "ざっし",
        japanese_basic: "ざっし",
        spanish: "revista",
      },
      {
        japanese_advance: "しゅりけん",
        japanese_basic: "しゅりけん",
        spanish: "estrella ninja",
      },
      {
        japanese_advance: "ティーカップ",
        japanese_basic: "ティーカップ",
        spanish: "taza de té",
      },
      {
        japanese_advance: "電子辞書",
        japanese_basic: "でんしじしょ",
        spanish: "diccionario electrónico",
      },
      {
        japanese_advance: "はし",
        japanese_basic: "はし",
        spanish: "palillos",
      },
      {
        japanese_advance: "はしおき",
        japanese_basic: "はしおき",
        spanish: "reposa palillos",
      },
      {
        japanese_advance: "花",
        japanese_basic: "はな",
        spanish: "flor",
      },
      {
        japanese_advance: "ハンカチ",
        japanese_basic: "ハンカチ",
        spanish: "pañuelo",
      },
      {
        japanese_advance: "ビデオカメラ",
        japanese_basic: "ビデオカメラ",
        spanish: "videocámara",
      },
      {
        japanese_advance: "ペン",
        japanese_basic: "ペン",
        spanish: "pluma",
      },
      {
        japanese_advance: "耳かき",
        japanese_basic: "みみかき",
        spanish: "limpiador de oídos",
      },
      {
        japanese_advance: "おもちゃ",
        japanese_basic: "おもちゃ",
        spanish: "juguete",
      },
      {
        japanese_advance: "切手",
        japanese_basic: "きって",
        spanish: "estampilla",
      },
      {
        japanese_advance: "ぬいぐるみ",
        japanese_basic: "ぬいぐるみ",
        spanish: "peluche",
      },
      {
        japanese_advance: "ゲーム",
        japanese_basic: "ゲーム",
        spanish: "juego",
      },
      {
        japanese_advance: "〜を上げます",
        japanese_basic: "〜をあげます",
        spanish: "dar (algo)",
      },
      {
        japanese_advance: "〜を貰います",
        japanese_basic: "〜をもらいます",
        spanish: "recibir (algo)",
      },
      {
        japanese_advance: "おしゃれ（な）",
        japanese_basic: "おしゃれ（な）",
        spanish: "a la moda",
      },
      {
        japanese_advance: "かっこいい",
        japanese_basic: "かっこいい",
        spanish: "cool",
      },
      {
        japanese_advance: "かわいい",
        japanese_basic: "かわいい",
        spanish: "lindo",
      },
      {
        japanese_advance: "すごい",
        japanese_basic: "すごい",
        spanish: "increíble",
      },
      {
        japanese_advance: "すてき（な）",
        japanese_basic: "すてき（な）",
        spanish: "encantador",
      },
      {
        japanese_advance: "まあまあ（な）",
        japanese_basic: "まあまあ（な）",
        spanish: "más o menos",
      },
      {
        japanese_advance: "おもしろい",
        japanese_basic: "おもしろい",
        spanish: "interesante",
      },
      {
        japanese_advance: "日本的（な）",
        japanese_basic: "にほんてき（な）",
        spanish: "japonés",
      },
      {
        japanese_advance: "めずらしい",
        japanese_basic: "めずらしい",
        spanish: "raro",
      },
      {
        japanese_advance: "大きい",
        japanese_basic: "おおきい",
        spanish: "grande",
      },
      {
        japanese_advance: "小さい",
        japanese_basic: "ちいさい",
        spanish: "pequeño",
      },
      {
        japanese_advance: "重い",
        japanese_basic: "おもい",
        spanish: "pesado",
      },
      {
        japanese_advance: "軽い",
        japanese_basic: "かるい",
        spanish: "ligero",
      },
      {
        japanese_advance: "長い",
        japanese_basic: "ながい",
        spanish: "largo",
      },
      {
        japanese_advance: "短い",
        japanese_basic: "みじかい",
        spanish: "corto",
      },
      {
        japanese_advance: "太い",
        japanese_basic: "ふとい",
        spanish: "ancho",
      },
      {
        japanese_advance: "細い",
        japanese_basic: "ほそい",
        spanish: "delgado",
      },
      {
        japanese_advance: "ゆるい",
        japanese_basic: "ゆるい",
        spanish: "flojo (ropa)",
      },
      {
        japanese_advance: "きつい",
        japanese_basic: "きつい",
        spanish: "apretado",
      },
      {
        japanese_advance: "服",
        japanese_basic: "ふく",
        spanish: "ropa",
      },
      {
        japanese_advance: "洋服",
        japanese_basic: "ようふく",
        spanish: "ropa occidental",
      },
      {
        japanese_advance: "着物",
        japanese_basic: "きもの",
        spanish: "kimono",
      },
      {
        japanese_advance: "浴衣",
        japanese_basic: "ゆかた",
        spanish: "yukata (kimono de verano)",
      },
      {
        japanese_advance: "コート",
        japanese_basic: "コート",
        spanish: "abrigo",
      },
      {
        japanese_advance: "ジャケット",
        japanese_basic: "ジャケット",
        spanish: "chaqueta",
      },
      {
        japanese_advance: "スーツ",
        japanese_basic: "スーツ",
        spanish: "traje",
      },
      {
        japanese_advance: "ワンピース",
        japanese_basic: "ワンピース",
        spanish: "vestido de una pieza",
      },
      {
        japanese_advance: "シャツ",
        japanese_basic: "シャツ",
        spanish: "camisa",
      },
      {
        japanese_advance: "Tシャツ",
        japanese_basic: "Tシャツ",
        spanish: "playera",
      },
      {
        japanese_advance: "セーター",
        japanese_basic: "セーター",
        spanish: "suéter",
      },
      {
        japanese_advance: "スカート",
        japanese_basic: "スカート",
        spanish: "falda",
      },
      {
        japanese_advance: "ジーンズ",
        japanese_basic: "ジーンズ",
        spanish: "pantalones jeans",
      },
      {
        japanese_advance: "パンツ",
        japanese_basic: "パンツ",
        spanish: "pantalones",
      },
      {
        japanese_advance: "パジャマ",
        japanese_basic: "パジャマ",
        spanish: "pijama",
      },
      {
        japanese_advance: "下着",
        japanese_basic: "したぎ",
        spanish: "ropa interior",
      },
      {
        japanese_advance: "靴",
        japanese_basic: "くつ",
        spanish: "zapatos",
      },
      {
        japanese_advance: "靴下",
        japanese_basic: "くつした",
        spanish: "calcetines",
      },
      {
        japanese_advance: "アクセサリー",
        japanese_basic: "アクセサリー",
        spanish: "accesorios",
      },
      {
        japanese_advance: "腕時計",
        japanese_basic: "うでどけい",
        spanish: "reloj",
      },
      {
        japanese_advance: "ネックレス",
        japanese_basic: "ネックレス",
        spanish: "collar",
      },
      {
        japanese_advance: "ピアス",
        japanese_basic: "ピアス",
        spanish: "aretes",
      },
      {
        japanese_advance: "指輪",
        japanese_basic: "ゆびわ",
        spanish: "anillo",
      },
      {
        japanese_advance: "スカーフ",
        japanese_basic: "スカーフ",
        spanish: "bufanda",
      },
      {
        japanese_advance: "マフラー",
        japanese_basic: "マフラー",
        spanish: "bufanda",
      },
      {
        japanese_advance: "手袋",
        japanese_basic: "てぶくろ",
        spanish: "guantes",
      },
      {
        japanese_advance: "ネクタイ",
        japanese_basic: "ネクタイ",
        spanish: "corbata",
      },
      {
        japanese_advance: "ベルト",
        japanese_basic: "ベルト",
        spanish: "cinturón",
      },
      {
        japanese_advance: "リボン",
        japanese_basic: "リボン",
        spanish: "listón",
      },
      {
        japanese_advance: "眼鏡",
        japanese_basic: "めがね",
        spanish: "gafas",
      },
      {
        japanese_advance: "帽子",
        japanese_basic: "ぼうし",
        spanish: "sombrero",
      },
      {
        japanese_advance: "〜をかけます",
        japanese_basic: "〜をかけます",
        spanish: "ponerse (gafas)",
      },
      {
        japanese_advance: "〜をかぶります",
        japanese_basic: "〜をかぶります",
        spanish: "ponerse (sombrero)",
      },
      {
        japanese_advance: "バッグ",
        japanese_basic: "バッグ",
        spanish: "bolsa",
      },
      {
        japanese_advance: "かばん",
        japanese_basic: "かばん",
        spanish: "maletín",
      },
      {
        japanese_advance: "〜を着ます",
        japanese_basic: "〜をきます",
        spanish: "ponerse (ropa)",
      },
      {
        japanese_advance: "〜をはきます",
        japanese_basic: "〜をはきます",
        spanish: "ponerse (pantalón, zapatos)",
      },
      {
        japanese_advance: "〜をぬぎます",
        japanese_basic: "〜をぬぎます",
        spanish: "quitarse",
      },
      {
        japanese_advance: "いろ",
        japanese_basic: "いろ",
        spanish: "color",
      },
      {
        japanese_advance: "青（い）",
        japanese_basic: "あお（い）",
        spanish: "azul",
      },
      {
        japanese_advance: "赤（い）",
        japanese_basic: "あか（い）",
        spanish: "rojo",
      },
      {
        japanese_advance: "オレンジ（の）",
        japanese_basic: "オレンジ（の）",
        spanish: "naranja",
      },
      {
        japanese_advance: "黄色（い）",
        japanese_basic: "きいろ（い）",
        spanish: "amarillo",
      },
      {
        japanese_advance: "グレー（の）",
        japanese_basic: "グレー（の）",
        spanish: "gris",
      },
      {
        japanese_advance: "黒（い）",
        japanese_basic: "くろ（い）",
        spanish: "negro",
      },
      {
        japanese_advance: "茶色（い）",
        japanese_basic: "ちゃいろ（い）",
        spanish: "marrón",
      },
      {
        japanese_advance: "白（い）",
        japanese_basic: "しろ（い）",
        spanish: "blanco",
      },
      {
        japanese_advance: "ピンク（の）",
        japanese_basic: "ピンク（の）",
        spanish: "rosa",
      },
      {
        japanese_advance: "緑（の）",
        japanese_basic: "みどり（の）",
        spanish: "verde",
      },
      {
        japanese_advance: "金色（の）",
        japanese_basic: "きんいろ（の）",
        spanish: "dorado",
      },
      {
        japanese_advance: "銀色（の）",
        japanese_basic: "ぎんいろ（の）",
        spanish: "plateado",
      },
      {
        japanese_advance: "水色（の）",
        japanese_basic: "みずいろ（の）",
        spanish: "celeste, azul claro",
      },
      {
        japanese_advance: "サイズ",
        japanese_basic: "サイズ",
        spanish: "talla",
      },
      {
        japanese_advance: "円",
        japanese_basic: "えん",
        spanish: "yen",
      },
      {
        japanese_advance: "お金",
        japanese_basic: "おかね",
        spanish: "dinero",
      },
      {
        japanese_advance: "無料",
        japanese_basic: "むりょう",
        spanish: "gratis",
      },
      {
        japanese_advance: "カード",
        japanese_basic: "カード",
        spanish: "tarjeta",
      },
      {
        japanese_advance: "サイン（をします）",
        japanese_basic: "サイン（をします）",
        spanish: "firmar",
      },
      {
        japanese_advance: "只",
        japanese_basic: "ただ",
        spanish: "gratis, libre de cargo",
      },
      {
        japanese_advance: "おつり",
        japanese_basic: "おつり",
        spanish: "cambio",
      },
      {
        japanese_advance: "レシート",
        japanese_basic: "レシート",
        spanish: "recibo",
      },
      {
        japanese_advance: "売り場",
        japanese_basic: "うりば",
        spanish: "sección de ventas",
      },
      {
        japanese_advance: "お客さん",
        japanese_basic: "おきゃくさん",
        spanish: "cliente",
      },
      {
        japanese_advance: "店員",
        japanese_basic: "てんいん",
        spanish: "dependiente",
      },
      {
        japanese_advance: "いくらですか",
        japanese_basic: "いくらですか",
        spanish: "¿cuánto cuesta?",
      },
      {
        japanese_advance: "〜をください",
        japanese_basic: "〜をください",
        spanish: "deme (por favor)",
      },
      {
        japanese_advance: "〜がほしいです",
        japanese_basic: "〜がほしいです",
        spanish: "quiero (algo)",
      },
      {
        japanese_advance: "払います",
        japanese_basic: "はらいます",
        spanish: "pagar",
      },
    ],
    */
}
