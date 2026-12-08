"""Genera la animación de orden de trazos en 行書 de un kanji, a partir de la fuente de 衡山.

En 行書 no hay datos abiertos de trazos (como KanjiVG para 楷書), así que se crean aquí:
  1. A mano (o con ayuda de Claude): la línea central de cada trazo, en orden y en la dirección
     del pincel → scripts/gyosho-strokes/<hex>.json  { "char": "休", "medians": [[[x,y],…], …] }
     Coordenadas en una caja de 1024 (origen arriba a la izquierda), sobre el glifo de la fuente.
  2. Este script reparte la tinta del glifo entre los trazos (cada píxel va al trazo cuya línea
     central está más cerca, sin cruzar entre manchas de tinta separadas) y guarda, por trazo,
     su región y su línea central → public/data/gyosho-strokes/<hex>.json
  La app (GyoshoStrokeOrder.vue) dibuja cada línea central con un pincel grueso, recortado a la
  región del trazo y a la silueta de la fuente: la tinta aparece siguiendo el recorrido del pincel.

Uso:
  pip install fonttools brotli scikit-image pillow numpy scipy
  python scripts/gyosho-strokes.py 休 --skeleton   # imagen de ayuda para trazar las líneas centrales
  python scripts/gyosho-strokes.py 休              # genera los datos y la imagen de control
Las imágenes se guardan en /tmp/gyosho-<hex>-{skeleton,check}.png.
"""
import json
import sys
from pathlib import Path

import numpy as np
from fontTools.pens.basePen import BasePen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage
from scipy.spatial import cKDTree
from skimage.draw import polygon as fill_polygon
from skimage.measure import approximate_polygon, find_contours

ROOT = Path(__file__).resolve().parent.parent
FONT = ROOT / 'public/fonts/kouzan-gyosho.woff2'
SIZE = 1024
COLORS = [(230, 60, 60), (240, 150, 40), (40, 170, 70), (40, 120, 230), (160, 60, 220), (230, 60, 170),
          (60, 190, 190), (120, 120, 40), (90, 90, 90), (200, 100, 60)]


class FlattenPen(BasePen):
    """Convierte las curvas del glifo en polígonos (para rasterizarlo sin navegador)."""

    def __init__(self, glyphset):
        super().__init__(glyphset)
        self.contours, self.cur = [], []

    def _moveTo(self, p):
        self.cur = [p]

    def _lineTo(self, p):
        self.cur.append(p)

    def _curveToOne(self, p1, p2, p3):
        p0 = self.cur[-1]
        for t in np.linspace(0, 1, 12)[1:]:
            u = 1 - t
            self.cur.append(tuple(u**3 * np.array(p0) + 3 * u * u * t * np.array(p1) + 3 * u * t * t * np.array(p2) + t**3 * np.array(p3)))

    def _qCurveToOne(self, p1, p2):
        p0 = self.cur[-1]
        for t in np.linspace(0, 1, 10)[1:]:
            u = 1 - t
            self.cur.append(tuple(u * u * np.array(p0) + 2 * u * t * np.array(p1) + t * t * np.array(p2)))

    def _closePath(self):
        if len(self.cur) > 2:
            self.contours.append(self.cur)
        self.cur = []

    _endPath = _closePath


def load_glyph(char):
    font = TTFont(FONT)
    glyphs = font.getGlyphSet()
    name = font.getBestCmap().get(ord(char))
    if not name:
        sys.exit(f'{char} no está en {FONT.name} (agrégalo con scripts/build-gyosho-font.py)')
    asc = font['hhea'].ascent
    svg = SVGPathPen(glyphs)
    glyphs[name].draw(svg)
    flat = FlattenPen(glyphs)
    glyphs[name].draw(flat)
    # Relleno con la regla "nonzero" (la de las fuentes): cada contorno suma o resta según su giro
    winding = np.zeros((SIZE, SIZE), np.int16)
    for c in flat.contours:
        xs = np.array([p[0] for p in c])
        ys = asc - np.array([p[1] for p in c])
        area = np.sum(xs * np.roll(ys, -1) - np.roll(xs, -1) * ys)
        rr, cc = fill_polygon(ys, xs, (SIZE, SIZE))
        winding[rr, cc] += 1 if area > 0 else -1
    return {'d': svg.getCommands(), 'transform': f'translate(0 {asc}) scale(1 -1)', 'ink': winding != 0}


def skeleton(char, out):
    from skimage.morphology import skeletonize

    ink = load_glyph(char)['ink']
    sk = skeletonize(ink)
    img = Image.new('RGB', (SIZE, SIZE), 'white')
    px = img.load()
    for y, x in zip(*np.nonzero(ink)):
        px[x, y] = (215, 215, 215)
    draw = ImageDraw.Draw(img)
    for i in range(0, SIZE, 128):
        draw.line([i, 0, i, SIZE], fill=(225, 225, 250))
        draw.line([0, i, SIZE, i], fill=(225, 225, 250))
        draw.text((i + 3, 3), str(i), fill=(90, 90, 200))
        draw.text((3, i + 3), str(i), fill=(90, 90, 200))
    for y, x in zip(*np.nonzero(sk)):
        n = sk[max(0, y - 1):y + 2, max(0, x - 1):x + 2].sum() - 1
        px[x, y] = (220, 30, 30)
        if n == 1:
            draw.ellipse([x - 7, y - 7, x + 7, y + 7], outline=(0, 120, 255), width=3)
        elif n >= 3:
            draw.ellipse([x - 5, y - 5, x + 5, y + 5], fill=(0, 170, 0))
    img.save(out)
    print('Esqueleto →', out)


def build(char, hexcode):
    cfg = json.loads((ROOT / f'scripts/gyosho-strokes/{hexcode}.json').read_text(encoding='utf-8'))
    glyph = load_glyph(char)
    ink = glyph['ink']
    medians = cfg['medians']

    # Puntos densos de cada línea central, con el trazo al que pertenecen
    pts, owner = [], []
    for i, m in enumerate(medians):
        for (x0, y0), (x1, y1) in zip(m, m[1:]):
            n = max(2, int(np.hypot(x1 - x0, y1 - y0) / 2))
            for t in np.linspace(0, 1, n):
                pts.append((x0 + (x1 - x0) * t, y0 + (y1 - y0) * t))
                owner.append(i)
    pts, owner = np.array(pts), np.array(owner)

    # Cada mancha de tinta separada solo se reparte entre los trazos que pasan por ella
    blobs, nblobs = ndimage.label(ink)

    def blob_at(x, y):
        yy, xx = int(round(y)), int(round(x))
        win = blobs[max(0, yy - 12):yy + 13, max(0, xx - 12):xx + 13]
        v = win[win > 0]
        return np.bincount(v).argmax() if len(v) else 0

    stroke_blob = [np.bincount([blob_at(x, y) for x, y in m]).argmax() for m in medians]
    labels = np.full(ink.shape, -1)
    for b in range(1, nblobs + 1):
        own = [i for i in range(len(medians)) if stroke_blob[i] == b] or list(range(len(medians)))
        sel = np.isin(owner, own)
        ys, xs = np.nonzero(blobs == b)
        _, idx = cKDTree(pts[sel]).query(np.c_[xs, ys])
        labels[ys, xs] = owner[sel][idx]

    def r(v):
        return round(float(v), 1)

    strokes = []
    for i, m in enumerate(medians):
        # Región algo más ancha que la tinta: el borde exterior lo pone la silueta de la fuente
        region = ndimage.binary_dilation(labels == i, iterations=3)
        d = ''
        for c in find_contours(np.pad(region, 1).astype(float), 0.5):
            c = approximate_polygon(c - 1, tolerance=1.5)
            if len(c) >= 3:
                d += 'M' + ' '.join(f'{r(x)},{r(y)}' for y, x in c) + 'Z'
        strokes.append({'clip': d, 'median': [[r(x), r(y)] for x, y in m]})

    # Números: junto al inicio de cada trazo, en el hueco más libre de tinta y lejos de los otros
    ys_ink, xs_ink = np.nonzero(ink)
    ink_tree = cKDTree(np.c_[xs_ink, ys_ink])
    placed = []
    for st, m in zip(strokes, medians):
        (x0, y0), (x1, y1) = m[0], m[1]
        back = np.arctan2(y0 - y1, x0 - x1)  # sentido contrario al primer tramo
        best = None
        for dist in (70, 90, 115):
            for a in np.radians(np.arange(0, 360, 20)):
                x, y = x0 + dist * np.cos(a), y0 + dist * np.sin(a)
                score = len(ink_tree.query_ball_point((x, y), 42)) * 4.0  # tinta bajo el número
                score += sum(max(0, 110 - np.hypot(x - px, y - py)) * 30 for px, py in placed)
                score += 0 if -10 <= x <= SIZE + 10 and -10 <= y <= SIZE + 10 else 5000
                score += (1 - np.cos(a - back)) * 60 + dist * 1.5
                if best is None or score < best[0]:
                    best = (score, x, y)
        placed.append(best[1:])
        st['label'] = [r(best[1]), r(best[2])]

    data = {'char': char, 'size': SIZE, 'outline': glyph['d'], 'transform': glyph['transform'], 'strokes': strokes}
    out = ROOT / f'public/data/gyosho-strokes/{hexcode}.json'
    out.write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
    print(f'OK: {char} ({len(strokes)} trazos) → {out.relative_to(ROOT)} ({out.stat().st_size // 1024 + 1} KB)')

    # Imagen de control: cada trazo de un color, con su línea central y su número
    rgb = np.full(ink.shape + (3,), 255, np.uint8)
    for i in range(len(medians)):
        rgb[labels == i] = [255 - (255 - c) // 2 for c in COLORS[i % len(COLORS)]]
    img = Image.fromarray(rgb)
    draw = ImageDraw.Draw(img)
    try:
        font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 34)
    except OSError:
        font = None
    for i, m in enumerate(medians):
        color = COLORS[i % len(COLORS)]
        draw.line([tuple(p) for p in m], fill=color, width=6, joint='curve')
        x, y = strokes[i]['label']
        draw.line([tuple(m[0]), (x, y)], fill=color, width=2)
        draw.ellipse([x - 20, y - 20, x + 20, y + 20], fill='white', outline=color, width=4)
        draw.text((x, y), str(i + 1), fill=color, font=font, anchor='mm')
    check = f'/tmp/gyosho-{hexcode}-check.png'
    img.resize((512, 512)).save(check)
    print('Control →', check)


if __name__ == '__main__':
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    char = sys.argv[1]
    hexcode = f'{ord(char):05x}'
    if '--skeleton' in sys.argv:
        skeleton(char, f'/tmp/gyosho-{hexcode}-skeleton.png')
    else:
        build(char, hexcode)
