# Extrai cores e vetoriza o logo novo (azul + laranja) a partir da imagem de referência.
import sys, numpy as np, potrace
from PIL import Image
src, out = sys.argv[1], sys.argv[2]
im = np.asarray(Image.open(src).convert('RGB')).astype(int)
R, G, B = im[..., 0], im[..., 1], im[..., 2]
blue = (B > 150) & (R < 90) & (B - R > 120)
orange = (R > 200) & (B < 110) & (R - B > 110)
print('blue', np.median(im[blue], axis=0), blue.sum())
print('orange', np.median(im[orange], axis=0), orange.sum())
ys, xs = np.where(blue | orange)
x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()
print('bbox', x0, y0, x1, y1)

def trace(mask):
    bm = potrace.Bitmap(~mask[y0:y1 + 1, x0:x1 + 1])
    path = bm.trace(turdsize=8, alphamax=1.0, opticurve=True, opttolerance=0.2)
    d = []
    for curve in path:
        d.append('M%.1f,%.1f' % (curve.start_point.x, curve.start_point.y))
        for seg in curve.segments:
            if seg.is_corner:
                d.append('L%.1f,%.1f L%.1f,%.1f' % (seg.c.x, seg.c.y, seg.end_point.x, seg.end_point.y))
            else:
                d.append('C%.1f,%.1f %.1f,%.1f %.1f,%.1f' % (seg.c1.x, seg.c1.y, seg.c2.x, seg.c2.y, seg.end_point.x, seg.end_point.y))
        d.append('Z')
    return ' '.join(d)

# máscara "suave": inclui o anti-aliasing (pixels a meio caminho do branco)
blue_m = (B - R > 70) & ~orange
orange_m = (R - B > 70) & (R > 150) & ~blue
w, h = x1 - x0 + 1, y1 - y0 + 1
svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}">
<path class="lb" fill="currentColor" fill-rule="evenodd" d="{trace(blue_m)}"/>
<path class="lo" fill="#FF8A1F" fill-rule="evenodd" d="{trace(orange_m)}"/>
</svg>'''
open(out, 'w').write(svg)
print('ok', w, h, len(svg))
