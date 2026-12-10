import json, subprocess, sys, unicodedata, re, tempfile, os
B = sys.argv[2] if len(sys.argv) > 2 else '/home/claude/nat'; OV = sys.argv[3] if len(sys.argv) > 3 else '/home/claude/ovn'; OUT = sys.argv[4] if len(sys.argv) > 4 else '/home/claude/salida_nat'
os.makedirs(OUT, exist_ok=True)
W = json.load(open(f'{B}/alineacion.json'))['words']
def nz(s):
    s = unicodedata.normalize('NFD', s.lower()); s = ''.join(c for c in s if unicodedata.category(c) != 'Mn')
    return re.sub(r'[^a-z0-9ñ ]', '', s).strip()
WN = [nz(w['text']) for w in W]
def tramo(fr, vez=1):
    q = nz(fr).split(); c = 0
    for i in range(len(WN) - len(q) + 1):
        if WN[i:i + len(q)] == q:
            c += 1
            if c == vez: return W[i]['start'], W[i + len(q) - 1]['end']
    raise SystemExit('no encuentro: ' + fr)
ini = lambda f, v=1: tramo(f, v)[0]; fin = lambda f, v=1: tramo(f, v)[1]
def tope(b):
    nxt = [w['start'] for w in W if w['start'] > b - 0.3]
    return min(b, nxt[0] - 0.14) if nxt else b
FIN = W[-1]['end'] + 0.6
seg = {
    'p1': (0.0, tope(fin('el camino apenas empezaba') + 0.4)),
    'p2_sin_sig': (ini('A los doce años') - 0.04, tope(fin('Huirá') + 0.45)),
    'p2': (ini('A los doce años') - 0.04, tope(fin('Sígueme para verlo mañana') + 0.5)),
    'p3': (ini('23 de agosto de 2006') - 0.04, FIN),
    'sig': (ini('Sígueme para verlo mañana') - 0.04, tope(fin('Sígueme para verlo mañana') + 0.5)),
}
for k, v in seg.items(): print(f'{k:12s} {v[0]:8.2f} {v[1]:8.2f} {v[1]-v[0]:6.2f}')
M = f'{B}/master.mp4'
def corte(a, b, f):
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-ss', f'{a:.3f}', '-to', f'{b:.3f}', '-i', M, '-af', f'afade=t=in:d=0.03,afade=t=out:st={max(0, b-a-0.05):.3f}:d=0.05', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '14', '-pix_fmt', 'yuv420p', '-c:a', 'pcm_s16le', '-ar', '44100', '-ac', '1', f], check=True)
def congelado(a_img, a, b, f):
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-loop', '1', '-framerate', '24', '-i', a_img, '-ss', f'{a:.3f}', '-to', f'{b:.3f}', '-i', M, '-map', '0:v', '-map', '1:a', '-shortest', '-vf', 'format=yuv420p', '-af', f'afade=t=in:d=0.03,afade=t=out:st={max(0, b-a-0.05):.3f}:d=0.05', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '14', '-c:a', 'pcm_s16le', '-ar', '44100', '-ac', '1', f], check=True)
def armar(nombre, partes, overlays):
    tmp = tempfile.mkdtemp(dir='/home/claude'); lista = []
    for i, k in enumerate(partes):
        f = f'{tmp}/s{i}.mov'
        if isinstance(k, tuple):
            img = f'{tmp}/c{i}.png'
            subprocess.run(['ffmpeg', '-y', '-v', 'error', '-ss', f'{k[1]:.3f}', '-i', M, '-frames:v', '1', img], check=True)
            congelado(img, *seg[k[0]], f)
        else:
            corte(*seg[k], f)
        lista.append(f)
    open(f'{tmp}/lista.txt', 'w').write(''.join("file '" + x + "'\n" for x in lista))
    fc = []; last = '0:v'
    for j, (png, t0, t1) in enumerate(overlays):
        fc.append(f"[{last}][{j+1}:v]overlay=0:0:enable='between(t,{t0:.2f},{t1:.2f})'[o{j}]"); last = f'o{j}'
    ins = ['-f', 'concat', '-safe', '0', '-i', f'{tmp}/lista.txt'] + sum([['-i', f'{OV}/{p}'] for p, _, _ in overlays], [])
    subprocess.run(['ffmpeg', '-y', '-v', 'error', *ins, '-filter_complex', ';'.join(fc), '-map', f'[{last}]', '-map', '0:a', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', f'{OUT}/{nombre}'], check=True)
    subprocess.run(['rm', '-rf', tmp])
    d = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f'{OUT}/{nombre}'], capture_output=True, text=True).stdout)
    print(nombre, round(d, 2))
if len(sys.argv) > 1 and sys.argv[1] == 'armar':
    D = lambda k: seg[k][1] - seg[k][0]
    armar('Natascha - video completo.mp4', ['p1', 'p2_sin_sig', 'p3'], [('real.png', 0, 3)])
    armar('Natascha - reel 1.mp4', ['p1', ('sig', seg['p1'][1] - 0.1)], [('parte1.png', 0, 9999), ('real.png', 0, 3), ('sigueme1.png', D('p1'), 9999)])
    armar('Natascha - reel 2.mp4', ['p2'], [('parte2.png', 0, 9999), ('real.png', 0, 3)])
    armar('Natascha - reel 3.mp4', ['p3'], [('parte3.png', 0, 9999), ('real.png', 0, 3)])
