import sys, io
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
import uharfbuzz as hb

src, out = sys.argv[1], sys.argv[2]
PAPER, KLEIN, INK, ORANGE, WHITE = '#F5F5F2', '#1F3BFF', '#0B0B12', '#FF5A1F', '#FFFFFF'

def inst(wght, wdth=125):
    f = TTFont(src)
    f = instantiateVariableFont(f, {'wght': wght, 'wdth': wdth})
    buf = io.BytesIO(); f.save(buf); data = buf.getvalue()
    return TTFont(io.BytesIO(data)), data

def shape(font, data, text, track=0):
    face = hb.Face(data); hbf = hb.Font(face)
    b = hb.Buffer(); b.add_str(text); b.guess_segment_properties()
    hb.shape(hbf, b, {'kern': True, 'liga': False})
    gs = font.getGlyphSet(); order = font.getGlyphOrder()
    pen = SVGPathPen(gs); x = 0
    bp = BoundsPen(gs)
    for info, pos in zip(b.glyph_infos, b.glyph_positions):
        name = order[info.codepoint]
        t = (1, 0, 0, -1, x + pos.x_offset, 0)
        gs[name].draw(TransformPen(pen, t)); gs[name].draw(TransformPen(bp, t))
        x += pos.x_advance + track
    return pen.getCommands(), bp.bounds  # bounds in y-down coords

def stem(font):
    gs = font.getGlyphSet(); bp = BoundsPen(gs); gs['l'].draw(bp)
    return bp.bounds[2] - bp.bounds[0]

def svg(w, h, body, bg=None, title=''):
    r = f'<rect width="{w:.0f}" height="{h:.0f}" fill="{bg}"/>' if bg else ''
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w:.0f} {h:.0f}" role="img" aria-label="{title}"><title>{title}</title>{r}{body}</svg>\n'

# ---------- Wordmark: "Raul Ricco" + orange square period ----------
f, d = inst(800)
cmds, (x0, y0, x1, y1) = shape(f, d, 'Raul Ricco', track=-12)
s = stem(f) * 0.92
gap = s * 0.38
dot_x = x1 + gap
pad = 0
W = dot_x + s - x0
H = y1 - y0
def wordmark(ink, bg=None, padding=0):
    p = padding
    g = f'<g transform="translate({p - x0:.1f},{p - y0:.1f})"><path d="{cmds}" fill="{ink}"/><rect x="{dot_x:.1f}" y="{-s:.1f}" width="{s:.1f}" height="{s:.1f}" fill="{ORANGE}"/></g>'
    return svg(W + 2*p, H + 2*p, g, bg, 'Raul Ricco')
open(f'{out}/raul-ricco-wordmark.svg', 'w').write(wordmark(INK))
open(f'{out}/raul-ricco-wordmark-branco.svg', 'w').write(wordmark(WHITE))
open(f'{out}/raul-ricco-wordmark-papel.svg', 'w').write(wordmark(INK, PAPER, H * 0.6))
open(f'{out}/raul-ricco-wordmark-klein.svg', 'w').write(wordmark(WHITE, KLEIN, H * 0.6))

# ---------- Monogram: "RR" + orange square at the foot ----------
f2, d2 = inst(900)
mc, (mx0, my0, mx1, my1) = shape(f2, d2, 'RR', track=-40)
ms = stem(f2) * 0.95
mw, mh = mx1 - mx0, my1 - my0
def mono(ink, bg, size=1000, radius=0, fill=0.62):
    # mark occupies ~62% of the square's width, optically centred
    gap = ms * 0.32
    full = mw + gap + ms
    scale = size * fill / full
    tw, th = full * scale, mh * scale
    ox, oy = (size - tw) / 2, (size - th) / 2 + th * 0.02
    sq = f'<rect x="{mx1 + gap:.1f}" y="{-ms:.1f}" width="{ms:.1f}" height="{ms:.1f}" fill="{ORANGE}"/>'
    g = f'<g transform="translate({ox:.1f},{oy:.1f}) scale({scale:.4f}) translate({-mx0:.1f},{-my0:.1f})"><path d="{mc}" fill="{ink}"/>{sq}</g>'
    r = f'<rect width="{size}" height="{size}" rx="{radius}" fill="{bg}"/>' if bg else ''
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {size} {size}" role="img" aria-label="Raul Ricco"><title>Raul Ricco</title>{r}{g}</svg>\n'
open(f'{out}/raul-ricco-monograma-klein.svg', 'w').write(mono(WHITE, KLEIN))
open(f'{out}/raul-ricco-monograma-papel.svg', 'w').write(mono(INK, PAPER))
open(f'{out}/raul-ricco-monograma-transparente.svg', 'w').write(mono(KLEIN, None))
open(f'{out}/favicon.svg', 'w').write(mono(WHITE, KLEIN, 64, 0, 0.8))
print('stem', s, 'wordmark', W, H, 'mono', mw, mh, ms)
