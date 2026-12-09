import sys, json
import numpy as np
sys.path.insert(0, "/home/claude/kit")
from sfx import Mezcla, SR
m = Mezcla(".", semilla=5)
W, S = m.W, m.S
TL = json.load(open("timeline.json"))
fin = lambda b: TL["bloques"][b]["segmentos"][-1]["fin"]
mid = lambda a, b: (fin(a) + S(b)) / 2
C = [mid("01", "02"), mid("02", "03"), mid("03", "04"), mid("04", "05"), mid("05", "06"), mid("06", "07"), mid("07", "08")]
r = np.random.default_rng(2)
def ruido(n, k):
    x = r.standard_normal(n)
    for _ in range(2): x = m.lp(x, k)
    return x / max(np.abs(x).max(), 1e-9)
def derrape(d, amp, f=900):
    n = int(d * SR); t = np.arange(n) / SR
    env = np.clip(t / 0.25, 0, 1) * np.clip((d - t) / 0.4, 0, 1)
    tono = np.sin(2 * np.pi * (f + 60 * np.sin(2 * np.pi * 3.1 * t)) * t) * 0.35
    return amp * (0.65 * ruido(n, 6) + tono) * env
def motor(d, amp, f0=95, f1=120):
    n = int(d * SR); t = np.arange(n) / SR; f = np.linspace(f0, f1, n); ph = 2 * np.pi * np.cumsum(f) / SR
    x = 0.5 * np.sign(np.sin(ph)) * 0.3 + 0.5 * np.sin(ph) + 0.25 * np.sin(2 * ph)
    env = np.clip(t / 0.2, 0, 1) * np.clip((d - t) / 0.3, 0, 1)
    return amp * m.lp(x, 4) * env
def polvo(d, amp):
    n = int(d * SR); t = np.arange(n) / SR
    return amp * ruido(n, 30) * np.clip(t / 0.3, 0, 1) * np.clip((d - t) / 0.5, 0, 1)
for c in C:
    m.poner(c - 0.3, m.whoosh(0.6, 0.12))
m.poner(0, motor(C[0], 0.05, 110, 140)); m.poner(0.2, derrape(C[0] - 0.2, 0.035))
tB = W("02", "un") - 0.05; tD = W("02", "tus") - 0.1
m.poner(C[0], derrape(tB - C[0] + 0.3, 0.04, 760)); m.poner(C[0], polvo(tB - C[0] + 1, 0.05))
m.poner(tB, motor(tD - tB, 0.045, 105, 130)); m.poner(tB + 0.8, derrape(tD - tB - 0.8, 0.03))
m.poner(tD, polvo(C[1] - tD, 0.03))
m.poner(W("04", "contravolante") - 0.05, m.boom(0.06, d=0.35, f0=140, f1=70))
m.poner(W("06", "rebota") - 0.1, derrape(1.6, 0.045, 1050))
m.poner(C[5], motor(C[6] - C[5], 0.03, 80, 70))
m.poner(C[6], motor(TL["total"] - C[6], 0.045, 110, 135)); m.poner(C[6] + 0.3, derrape(TL["total"] - C[6] - 0.3, 0.03))
m.poner(0, m.archivo("musica.wav", 0.1), "mus")
m.finalizar()
