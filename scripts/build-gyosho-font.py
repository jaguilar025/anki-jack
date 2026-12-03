"""Recorta la fuente 行書 a los kanji de las unidades de práctica y la guarda en WOFF2.

Fuente: 衡山毛筆フォント行書 (青柳衡山). Licencia: dominio público ("著作権放棄で完全フリー":
libre de usar, modificar y redistribuir). Se distribuye en el paquete Debian fonts-kouzan-mouhitsu.

Uso:
  1. pip install fonttools brotli
  2. Descarga el .ttf (p. ej. del paquete Debian fonts-kouzan-mouhitsu:
     usr/share/fonts/truetype/kouzan-mouhitsu/kouzan-mouhitsu-gyosho.ttf)
  3. python scripts/build-gyosho-font.py <ruta/kouzan-mouhitsu-gyosho.ttf>
Lee los kanji de src/data/gyosho.js y escribe public/fonts/kouzan-gyosho.woff2.
"""
import re
import sys
from pathlib import Path

from fontTools import subset

ROOT = Path(__file__).resolve().parent.parent
units = (ROOT / 'src/data/gyosho.js').read_text(encoding='utf-8')
chars = sorted(set(re.findall(r"'([一-鿿])'", units)))
out = ROOT / 'public/fonts/kouzan-gyosho.woff2'

options = subset.Options()
options.notdef_outline = False
options.flavor = 'woff2'
options.layout_features = []
# La fuente es antigua: su tabla 'gasp' está mal formada y 'mort' es un formato obsoleto de Apple.
# Ninguna hace falta para mostrarla en el navegador.
options.drop_tables += ['gasp', 'mort']
font = subset.load_font(sys.argv[1], options)
# Algunos componentes sueltos (扌 氵 辶) existen en la fuente pero con el glifo vacío: se excluyen
# para que el navegador use la fuente de respaldo en vez de mostrar un hueco
cmap = font.getBestCmap()
glyf = font['glyf']
empty = [c for c in chars if ord(c) in cmap and glyf[cmap[ord(c)]].numberOfContours == 0]
missing = [c for c in chars if ord(c) not in cmap]
chars = [c for c in chars if c not in empty and c not in missing]
if empty or missing:
    print('Sin glifo en la fuente (se usará la de respaldo):', ''.join(empty + missing))
subsetter = subset.Subsetter(options)
subsetter.populate(text=''.join(chars))
subsetter.subset(font)
subset.save_font(font, str(out), options)
print(f'OK: {len(chars)} kanji → {out} ({out.stat().st_size // 1024} KB)')
