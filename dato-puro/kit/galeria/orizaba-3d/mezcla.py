import sys, json
import numpy as np
sys.path.insert(0, "/home/claude/kit")
from sfx import Mezcla, SR
m = Mezcla(".", semilla=17)
W, S = m.W, m.S
TL = json.load(open("timeline.json"))
fin = lambda b: TL["bloques"][b]["segmentos"][-1]["fin"]
mid = lambda a, b: (fin(a) + S(b)) / 2
C1, C2, C3, C4, C5, C6 = mid("02", "03"), mid("04", "05"), mid("07", "08"), mid("08", "09"), mid("09", "10"), mid("10", "11")
PI = np.pi
r = np.random.default_rng(5)

def ruido_filtrado(d, k, amp, env=None):
    n = int(d * SR)
    x = m.lp(m.lp(r.standard_normal(n), k), k)
    x = x / max(np.abs(x).max(), 1e-9)
    e = np.sin(np.linspace(0, PI, n)) ** 0.6 if env is None else env
    return amp * x * e

def viento(d, amp):
    n = int(d * SR)
    t = np.arange(n) / SR
    mod = 0.65 + 0.35 * np.sin(2 * PI * 0.23 * t + 1.1) * np.sin(2 * PI * 0.41 * t)
    return ruido_filtrado(d, 70, amp) * mod

def tono(d, f0, f1, amp, env):
    n = int(d * SR)
    f = np.linspace(f0, f1, n)
    return amp * np.sin(2 * PI * np.cumsum(f) / SR) * env

for c in [C1, C2, C3, C4, C5, C6]:
    m.poner(c - 0.35, m.whoosh(0.7, 0.16))

m.poner(S("02") - 0.2, viento(C1 - S("02") + 0.4, 0.05))
m.poner(C1, m.oleaje(4.0, 0.05, sube=False))
m.poner(C3, viento(C4 - C3 + 0.2, 0.06))
m.poner(C5, viento(TL["total"] - C5, 0.045))

KA = [(C2 - 0.3, -8 * PI), (W("05", "entra") - 0.12, 0), (W("05", "explota"), 2 * PI), (W("05", "explota") + 1.0, 4 * PI),
      (W("06", "fuerza") - 0.1, 6 * PI), (fin("06") + 0.8, 8 * PI), (fin("06") + 2.3, 12 * PI)]
def theta(t):
    for i in range(1, len(KA)):
        if t <= KA[i][0]:
            (a, va), (b, vb) = KA[i - 1], KA[i]
            return va + (vb - va) * (t - a) / (b - a)
    (a, va), (b, vb) = KA[-2], KA[-1]
    return vb + (t - b) * (vb - va) / (b - a)
ts = np.arange(C2, C3, 0.002)
th = np.array([theta(t) for t in ts])
k = np.floor((th - 2 * PI) / (4 * PI))
chispas = [ts[i] for i in range(1, len(ts)) if k[i] != k[i - 1]]
for t in chispas:
    fuerte = abs(t - W("05", "explota")) < 0.05
    m.poner(t, m.boom(0.16 if fuerte else 0.07, d=0.35, f0=110, f1=45))
    m.poner(t - 0.01, m.click(0.05 if fuerte else 0.025))
t = C4 - 0.4 + 0.7
while t < C5:
    m.poner(t, m.boom(0.05, d=0.3, f0=100, f1=45))
    t += 1.4
d = C5 - C4 + 0.2
n = int(d * SR)
tt = np.arange(n) / SR + C4
b = np.clip((tt - (W("09", "aprieta") - 0.3)) / (W("09", "alcance") + 0.5 - W("09", "aprieta")), 0, 1)
b = b * b * (3 - 2 * b)
f = 700 + 2600 * b
env = (0.25 + 0.75 * b) * np.clip((C5 + 0.2 - tt) / 0.4, 0, 1) * np.clip((tt - C4) / 0.3, 0, 1)
m.poner(C4, 0.022 * np.sin(2 * PI * np.cumsum(f) / SR) * env + ruido_filtrado(d, 6, 0.012, env))
d = C6 - C5
n = int(d * SR)
env = np.clip(np.arange(n) / SR / 0.6, 0, 1) * np.clip((d - np.arange(n) / SR) / 0.5, 0, 1)
m.poner(C5, tono(d, 240, 300, 0.014, env) + tono(d, 480, 600, 0.007, env))
m.poner(S("03") + 0.2, m.bip(0.05, 1320))
m.poner(S("03") + 0.32, m.bip(0.04, 1760))
m.poner(W("07", "mezcla"), m.bip(0.04, 1500))
m.poner(W("07", "chispa"), m.bip(0.04, 1500))
m.poner(W("07", "inventar"), m.bip(0.05, 380, 0.16))
m.poner(0, m.archivo("musica.wav", 0.1), "mus")
m.finalizar()
