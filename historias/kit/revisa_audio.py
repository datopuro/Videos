import sys, subprocess, wave, os
import numpy as np

def duracion(f, tipo):
    r = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', tipo, '-show_entries', 'stream=duration', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout.strip()
    return float(r) if r else None

def revisar(f, tramo_mudo=1.0, dif_max=0.35):
    problemas = []
    da, dv = duracion(f, 'a:0'), duracion(f, 'v:0')
    if da is None:
        return ['no tiene pista de audio']
    if abs(da - dv) > dif_max:
        problemas.append('audio %.2f s y video %.2f s no coinciden' % (da, dv))
    tmp = '/tmp/revisa_audio_%d.wav' % os.getpid()
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', f, '-vn', '-ac', '1', '-ar', '16000', tmp], check=True)
    w = wave.open(tmp)
    a = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(float)
    os.remove(tmp)
    sr, v = 16000, int(0.1 * 16000)
    mudo = [float(np.sqrt((a[i:i + v] ** 2).mean())) < 0.5 for i in range(0, len(a) - v, v)]
    ini = None
    for i, m in enumerate(mudo + [False]):
        if m and ini is None:
            ini = i
        if not m and ini is not None:
            if (i - ini) * 0.1 >= tramo_mudo:
                problemas.append('silencio digital de %.1f s a %.1f s' % (ini * 0.1, i * 0.1))
            ini = None
    return problemas

if __name__ == '__main__':
    mal = 0
    for f in sys.argv[1:]:
        p = revisar(f)
        print(('FALLA ' if p else 'ok    ') + os.path.basename(f) + ('  ' + '; '.join(p) if p else ''))
        mal += bool(p)
    sys.exit(1 if mal else 0)
