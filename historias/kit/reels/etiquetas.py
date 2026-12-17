import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

KIT = Path(__file__).resolve().parents[1]
F = str(KIT / 'fuentes' / 'Poppins-ExtraBold.ttf')
OUT = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).parent / 'ov'
PARTES = int(sys.argv[2]) if len(sys.argv) > 2 else 3
OUT.mkdir(parents=True, exist_ok=True)

def etiqueta(nombre, txt, xy, tam, fondo, color, anchor, pad=14, radio=10):
    im = Image.new('RGBA', (1080, 1920), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    f = ImageFont.truetype(F, tam)
    b = d.textbbox(xy, txt, font=f, anchor=anchor)
    d.rounded_rectangle((b[0] - pad, b[1] - pad, b[2] + pad, b[3] + pad), radio, fill=fondo)
    d.text(xy, txt, font=f, fill=color, anchor=anchor)
    im.save(OUT / nombre)

for n in range(1, PARTES + 1):
    etiqueta(f'parte{n}.png', f'PARTE {n} DE {PARTES}', (1050, 44), 34, (200, 38, 43, 235), 'white', 'ra', 12)
etiqueta('real.png', 'HISTORIA REAL · RECONSTRUCCIÓN ANIMADA', (540, 1660), 36, (0, 0, 0, 190), (255, 210, 63), 'ma', 18, 12)
etiqueta('sigueme.png', 'SÍGUEME PARA LA SIGUIENTE PARTE', (540, 900), 52, (200, 38, 43, 240), 'white', 'mm', 18, 12)
etiqueta('sigueme3.png', 'SÍGUEME PARA MÁS HISTORIAS REALES', (540, 900), 50, (200, 38, 43, 240), 'white', 'mm', 18, 12)
print('etiquetas en', OUT)
