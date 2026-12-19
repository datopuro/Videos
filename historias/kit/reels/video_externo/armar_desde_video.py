import json, re, os, subprocess, unicodedata, shutil
from PIL import Image, ImageDraw, ImageFont, ImageFilter

B = '/home/claude/fawzia'
KIT = '/home/claude/kit'
OUT = '/home/claude/salida_fawzia'
OV = '/home/claude/repo/historias/kit/reels/ov'
TMP = f'{B}/tmp'
FB = f'{KIT}/fuentes/Poppins-ExtraBold.ttf'
FS = f'{KIT}/fuentes/Poppins-SemiBold.ttf'
W, H, FPS = 1080, 1920, 24
os.makedirs(OUT, exist_ok=True); os.makedirs(f'{OUT}/miniaturas', exist_ok=True)
shutil.rmtree(TMP, ignore_errors=True); os.makedirs(TMP)

def run(*a): subprocess.run(list(a), check=True)
def dur(f): return float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout)

nz = lambda s: re.sub(r'[^a-z0-9ñ ]', '', ''.join(c for c in unicodedata.normalize('NFD', s.lower()) if unicodedata.category(c) != 'Mn')).strip()
class Al:
    def __init__(s, f): s.W = json.load(open(f))['words']; s.N = [nz(w['text']) for w in s.W]
    def tr(s, fr):
        q = nz(fr).split()
        for i in range(len(s.N) - len(q) + 1):
            if s.N[i:i + len(q)] == q: return s.W[i]['start'], s.W[i + len(q) - 1]['end']
        raise SystemExit('no: ' + fr)
    def palabras(s, a, b): return [w for w in s.W if w['start'] >= a - 0.02 and w['end'] <= b + 0.3]

AV = Al(f'{B}/alineacion.json')
AW = Al(f'{B}/alineacion_wav.json')
VID_FIN = dur(f'{B}/base.mp4')

P1 = (0.0, AV.tr('Y lo que venía era peor.')[1] + 0.5)
P2 = (AV.tr('Fawzia se casó con Hamid')[0] - 0.1, AV.tr('Y no eran solo amenazas.')[1] + 0.5)
P3 = (AV.tr('Fawzia sobrevivió al atentado')[0] - 0.1, VID_FIN - 0.05)
E2 = (AV.tr('Fawzia Koofi, la bebé')[0] - 0.1, AV.tr('acaban de tomar el poder en Afganistán.')[1] + 0.4)
E3 = (AV.tr('Fawzia Koofi es vicepresidenta')[0] - 0.1, AV.tr('ahora la amenazan de muerte.')[1] + 0.5)
H2 = (AW.tr('Diez días después de su boda')[0] - 0.08, AW.tr('arrestaron a su esposo.')[1] + 0.4)
H3 = (AW.tr('Intentaron matarla en 2010.')[0] - 0.08, AW.tr('se sentó a negociar con los talibanes.')[1] + 0.45)
print({k: (round(v[0], 2), round(v[1], 2)) for k, v in dict(P1=P1, P2=P2, P3=P3, E2=E2, E3=E3, H2=H2, H3=H3).items()})

def cuadro(t, f):
    run('ffmpeg', '-v', 'error', '-y', '-ss', f'{t:.3f}', '-i', f'{B}/base.mp4', '-frames:v', '1', '-vf', f'scale={W}:{H}:flags=lanczos', f)
    return Image.open(f).convert('RGB')

def borde(im):
    w, h = im.size
    m = Image.new('L', (w // 4, h // 4), 0); d = ImageDraw.Draw(m)
    d.ellipse((-w // 30, -h // 40, w // 4 + w // 30, h // 4 + h // 40), fill=255)
    m = m.filter(ImageFilter.GaussianBlur(w // 70)).resize((w, h))
    rojo = Image.new('RGB', (w, h), (150, 8, 8))
    return Image.composite(im, Image.blend(im, rojo, 0.72), m)

def franja(im, txt, y, tam=70):
    w = im.size[0]; capa = Image.new('RGBA', (w * 2, 160), (0, 0, 0, 0)); d = ImageDraw.Draw(capa)
    d.rectangle((0, 18, w * 2, 142), fill=(200, 38, 43, 255))
    f = ImageFont.truetype(FB, tam)
    while d.textlength(txt, font=f) > w - 90: tam -= 3; f = ImageFont.truetype(FB, tam)
    d.text((w, 82), txt, font=f, fill='white', anchor='mm')
    capa = capa.rotate(3, resample=Image.BICUBIC, expand=False)
    im.paste(capa, (-w // 2, y - 80), capa)

def titulo(im, lineas, y, tam=150):
    d = ImageDraw.Draw(im); w = im.size[0]
    for i, l in enumerate(lineas):
        t = tam; f = ImageFont.truetype(FB, t)
        while d.textlength(l, font=f) > w - 80: t -= 4; f = ImageFont.truetype(FB, t)
        d.text((w // 2, y + i * tam * 1.02), l, font=f, fill='#ffd23f', anchor='mm', stroke_width=int(t * 0.1), stroke_fill='#111')

def parte(im, n):
    d = ImageDraw.Draw(im); f = ImageFont.truetype(FB, 64); txt = f'PARTE {n}'
    tw = d.textlength(txt, font=f) + 60
    d.rectangle((W // 2 - tw // 2, 1640, W // 2 + tw // 2, 1740), fill='#111')
    d.text((W // 2, 1691), txt, font=f, fill='#ffd23f', anchor='mm')

MINI = {}
def miniatura_reel(n, t, fr, tit):
    im = borde(cuadro(t, f'{TMP}/c{n}.png'))
    franja(im, fr, 330); titulo(im, tit, 1330 if len(tit) > 1 else 1390, 150 if len(tit) > 1 else 160); parte(im, n)
    p = f'{OUT}/miniaturas/Fawzia Koofi - miniatura reel {n}.jpg'; im.save(p, quality=92); MINI[n] = p

miniatura_reel(1, 37.0, 'LA DEJARON AL SOL AL NACER', ['LA HIJA', 'NÚMERO 19'])
miniatura_reel(2, 124.0, '10 DÍAS DESPUÉS DE SU BODA', ['SE LO', 'LLEVARON'])
miniatura_reel(3, 214.0, 'INTENTARON MATARLA 2 VECES', ['FRENTE A', 'ELLOS'])

def miniatura_completo():
    tiles = [cuadro(t, f'{TMP}/h{i}.png') for i, t in enumerate([37.0, 124.0, 214.0])]
    lienzo = Image.new('RGB', (1280, 720))
    for i, im in enumerate(tiles):
        c = im.resize((427, 759), Image.LANCZOS).crop((0, 20, 427, 740))
        lienzo.paste(c, (i * 427, 0))
    d = ImageDraw.Draw(lienzo)
    for x in (427, 854): d.rectangle((x - 3, 0, x + 3, 720), fill='#111')
    lienzo = borde(lienzo)
    f = ImageFont.truetype(FB, 46); d = ImageDraw.Draw(lienzo)
    d.rectangle((0, 22, 1280, 98), fill=(200, 38, 43)); d.text((640, 60), 'LA DEJARON AL SOL AL NACER', font=f, fill='white', anchor='mm')
    f = ImageFont.truetype(FB, 78)
    d.text((640, 560), 'TERMINÓ FRENTE', font=f, fill='#ffd23f', anchor='mm', stroke_width=9, stroke_fill='#111')
    d.text((640, 650), 'A LOS TALIBANES', font=f, fill='#ffd23f', anchor='mm', stroke_width=9, stroke_fill='#111')
    lienzo.save(f'{OUT}/miniaturas/Fawzia Koofi - miniatura video completo.jpg', quality=92)
miniatura_completo()

FSUB = 65
fsub = ImageFont.truetype(FS, FSUB)
def renglones(pals, ancho=W * 0.84):
    d = ImageDraw.Draw(Image.new('L', (1, 1)))
    rs, cur = [], []
    for p in pals:
        prueba = ' '.join(cur + [p])
        if cur and d.textlength(prueba, font=fsub) > ancho: rs.append(cur); cur = [p]
        else: cur.append(p)
    if cur: rs.append(cur)
    return rs

def trozos(palabras, off):
    out, cur = [], []
    def cierra():
        if cur: out.append([cur[0]['start'] + off, cur[-1]['end'] + off, ' '.join(w['text'] for w in cur)])
    for i, w in enumerate(palabras):
        if cur and (len(renglones([x['text'] for x in cur] + [w['text']])) > 2 or w['start'] - cur[-1]['end'] > 0.6):
            cierra(); cur = []
        cur.append(w)
        if re.search(r'[.?!:]$', w['text']) or (re.search(r',$', w['text']) and len(' '.join(x['text'] for x in cur)) > 22):
            cierra(); cur = []
    cierra()
    for i in range(len(out) - 1): out[i][1] = min(max(out[i][1] + 0.25, out[i][1]), out[i + 1][0])
    return out

def png_sub(txt, f):
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    rs = renglones(txt.split()); alto = FSUB * 1.28; hT = alto * len(rs)
    y0 = H * 0.74 - hT / 2; wc = max(d.textlength(' '.join(r), font=fsub) for r in rs) + FSUB * 1.1
    d.rounded_rectangle((W / 2 - wc / 2, y0 - FSUB * 0.22, W / 2 + wc / 2, y0 + hT + FSUB * 0.22), radius=int(FSUB * 0.34), fill=(12, 13, 18, 168))
    for i, r in enumerate(rs): d.text((W / 2, y0 + i * alto + alto / 2 - 4), ' '.join(r), font=fsub, fill='white', anchor='mm')
    im.save(f)

VOZ = f'{B}/voz.wav'; WAV = f'{B}/voz_original.wav'; BASE = f'{B}/base.mp4'
ENC = ['-c:v', 'libx264', '-preset', 'veryfast', '-crf', '16', '-pix_fmt', 'yuv420p', '-r', str(FPS), '-c:a', 'pcm_s16le', '-ar', '44100', '-ac', '1']
SC = f'scale={W}:{H}:flags=lanczos,fps={FPS},setsar=1'

def pieza_video(a, b, f, audio=None, aa=None):
    d = b - a
    if audio is None:
        run('ffmpeg', '-v', 'error', '-y', '-ss', f'{a:.3f}', '-t', f'{d:.3f}', '-i', BASE, '-ss', f'{a:.3f}', '-t', f'{d:.3f}', '-i', VOZ, '-map', '0:v', '-map', '1:a', '-vf', SC, '-af', f'afade=t=in:d=0.02,afade=t=out:st={d - 0.05:.3f}:d=0.05', *ENC, f)
    else:
        run('ffmpeg', '-v', 'error', '-y', '-ss', f'{a:.3f}', '-t', f'{d:.3f}', '-i', BASE, '-ss', f'{aa:.3f}', '-t', f'{d:.3f}', '-i', audio, '-map', '0:v', '-map', '1:a', '-vf', SC, '-af', f'afade=t=in:d=0.02,afade=t=out:st={d - 0.05:.3f}:d=0.05', *ENC, f)
    return d

def pieza_mini(png, d, audio, aa, f):
    z = f"scale=1296:2304,zoompan=z='min(1+0.0009*on,1.2)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d={int(d * FPS) + 2}:s={W}x{H}:fps={FPS},setsar=1"
    run('ffmpeg', '-v', 'error', '-y', '-loop', '1', '-framerate', str(FPS), '-t', f'{d:.3f}', '-i', png, '-ss', f'{aa:.3f}', '-t', f'{d:.3f}', '-i', audio, '-vf', z, '-af', 'afade=t=in:d=0.02', '-t', f'{d:.3f}', *ENC, f)
    return d

def pieza_fija(fuente, d, audio, f):
    img = f + '.png'
    run('ffmpeg', '-v', 'error', '-y', '-sseof', '-0.1', '-i', fuente, '-frames:v', '1', '-update', '1', img)
    run('ffmpeg', '-v', 'error', '-y', '-loop', '1', '-framerate', str(FPS), '-i', img, '-i', audio, '-t', f'{d:.3f}', '-af', 'apad', *ENC, f)
    return d

def armar(nombre, piezas, etiquetas, subs_fuentes):
    lst, T, marcas, subs = [], 0.0, {}, []
    for i, p in enumerate(piezas):
        f = f'{TMP}/{nombre[:6]}_{i}.mov'; k = p[0]
        if k == 'vid': d = pieza_video(p[1], p[2], f)
        elif k == 'broll': d = pieza_video(p[1], p[1] + (p[4] - p[3]), f, p[2], p[3])
        elif k == 'mini': d = pieza_mini(p[1], p[4] - p[3], p[2], p[3], f)
        elif k == 'sig':
            d = dur(p[1]) + 0.5; pieza_fija(lst[-1], d, p[1], f); marcas['sig'] = T
        if len(p) > 0 and k in ('vid',): subs += trozos(AV.palabras(p[1], p[2]), T - p[1])
        if k == 'broll' and p[2] == VOZ: subs += trozos(AV.palabras(p[3], p[4]), T - p[3])
        if k == 'broll' and p[2] == WAV: subs += trozos(AW.palabras(p[3], p[4]), T - p[3])
        lst.append(f); T += d
    subs = [s for s in subs if s[1] > s[0]]
    open(f'{TMP}/l.txt', 'w').write(''.join(f"file '{x}'\n" for x in lst))
    run('ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', f'{TMP}/l.txt', '-c', 'copy', f'{TMP}/cat.mov')
    vacio = f'{TMP}/vacio.png'; Image.new('RGBA', (W, H), (0, 0, 0, 0)).save(vacio)
    sl, t = [], 0.0
    for j, (a, b, txt) in enumerate(subs):
        if a > t: sl += [f"file '{vacio}'", f'duration {a - t:.3f}']
        p = f'{TMP}/s_{nombre[:6]}_{j}.png'; png_sub(txt, p); sl += [f"file '{p}'", f'duration {b - a:.3f}']; t = b
    sl += [f"file '{vacio}'", f'duration {max(0.1, T - t):.3f}', f"file '{vacio}'"]
    open(f'{TMP}/subs.txt', 'w').write('\n'.join(sl) + '\n')
    ins, fc, last = ['-i', f'{TMP}/cat.mov', '-f', 'concat', '-safe', '0', '-i', f'{TMP}/subs.txt', '-stream_loop', '-1', '-i', f'{B}/musica.wav'], [f'[1:v]format=rgba,fps={FPS}[sb]', '[0:v][sb]overlay=0:0:shortest=1[v0]'], 'v0'
    for j, (png, a, b) in enumerate(etiquetas):
        a = marcas.get(a, a); ins += ['-i', png]
        fc.append(f"[{last}][{j + 3}:v]overlay=0:0:enable='between(t,{a:.2f},{b:.2f})'[e{j}]"); last = f'e{j}'
    fc.append(f'[2:a]volume=0.085,atrim=0:{T:.3f}[m];[0:a][m]amix=inputs=2:duration=first:normalize=0[a]')
    run('ffmpeg', '-v', 'error', '-y', *ins, '-filter_complex', ';'.join(fc), '-map', f'[{last}]', '-map', '[a]', '-t', f'{T:.3f}', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', f'{OUT}/{nombre}')
    print(nombre, round(T, 1), 's,', len(subs), 'subtítulos')

S1 = f'{KIT}/audio/sigueme_partes.mp3'; S3 = f'{KIT}/audio/sigueme_nuevas.mp3'
dE2, dE3, dH2, dH3 = E2[1] - E2[0], E3[1] - E3[0], H2[1] - H2[0], H3[1] - H3[0]
if 0: armar('Fawzia Koofi - video completo.mp4', [('vid', 0.0, VID_FIN - 0.05)], [(f'{OV}/real.png', 0, 3)], None)
if 0: armar('Fawzia Koofi - reel 1.mp4', [('vid', *P1), ('sig', S1)], [(f'{OV}/parte1.png', 0, 9999), (f'{OV}/real.png', 0, 3), (f'{OV}/sigueme.png', 'sig', 9999)], None)
armar('Fawzia Koofi - reel 2.mp4', [
    ('mini', MINI[2], VOZ, E2[0], E2[0] + 1.6),
    ('broll', P1[1] - (dE2 - 1.6) - 0.3, VOZ, E2[0] + 1.6, E2[1]),
    ('broll', 121.5, WAV, H2[0], H2[1]),
    ('vid', *P2), ('sig', S1)], [(f'{OV}/parte2.png', 1.6, 9999), (f'{OV}/real.png', 1.6, 4.6), (f'{OV}/sigueme.png', 'sig', 9999)], None)
armar('Fawzia Koofi - reel 3.mp4', [
    ('mini', MINI[3], VOZ, E3[0], E3[0] + 1.6),
    ('broll', P2[1] - (dE3 - 1.6) - 0.3, VOZ, E3[0] + 1.6, E3[1]),
    ('broll', 202.0, WAV, H3[0], H3[0] + dH3 / 2),
    ('broll', 289.0, WAV, H3[0] + dH3 / 2, H3[1]),
    ('vid', *P3), ('sig', S3)], [(f'{OV}/parte3.png', 1.6, 9999), (f'{OV}/real.png', 1.6, 4.6), (f'{OV}/sigueme3.png', 'sig', 9999)], None)
