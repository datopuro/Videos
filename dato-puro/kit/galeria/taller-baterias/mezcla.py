import sys, json
import numpy as np
sys.path.insert(0, "/home/claude/kit")
from sfx import Mezcla, SR
m = Mezcla(".", semilla=8)
W, S = m.W, m.S
TL = json.load(open("timeline.json"))
TOT = TL["total"]
seg = lambda b, i: TL["bloques"][b]["segmentos"][i]["ini"]
fin = lambda b: TL["bloques"][b]["segmentos"][-1]["fin"]
ids = ["01", "02", "03", "04", "05", "06", "07", "08"]
C = [(fin(ids[i]) + S(ids[i + 1])) / 2 for i in range(7)]
r = np.random.default_rng(3)


def zumbido(d, amp, f=120):
    n = int(d * SR); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * 2 * f * t) + 0.1 * r.standard_normal(n)
    return amp * m.lp(x, 4) * np.clip(t / 0.2, 0, 1) * np.clip((d - t) / 0.3, 0, 1)


def agua(d, amp):
    n = int(d * SR); t = np.arange(n) / SR
    x = r.standard_normal(n)
    for _ in range(3):
        x = m.lp(x, 12)
    x = x / max(np.abs(x).max(), 1e-9)
    return amp * x * np.clip(t / 0.4, 0, 1) * np.clip((d - t) / 0.5, 0, 1)


def arranque(d, amp):
    n = int(d * SR); t = np.arange(n) / SR
    f = 9 + 4 * np.clip(t / d, 0, 1)
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = (0.6 + 0.4 * np.sign(np.sin(ph))) * np.sin(2 * np.pi * 95 * t) + 0.2 * r.standard_normal(n)
    return amp * m.lp(x, 3) * np.clip(t / 0.05, 0, 1) * np.clip((d - t) / 0.3, 0, 1)


for c in C:
    m.poner(c - 0.25, m.whoosh(0.5, 0.08))
m.poner(0.2, zumbido(C[0] - 0.3, 0.02))
m.poner(seg("02", 0) + 0.4, agua(C[2] - seg("02", 0) - 0.4, 0.05))
m.poner(C[3], agua(C[4] - C[3], 0.045))
m.poner(seg("04", 1), zumbido(C[3] - seg("04", 1), 0.02, 100))
for b, w in [("02", "taladro"), ("02", "coche"), ("04", "cargada"), ("04", "tuya"), ("06", "200"), ("07", "18")]:
    m.poner(W(b, w) - 0.1, m.click(0.05))
m.poner(W("06", "pide") - 0.1, arranque(2.6, 0.07))
m.poner(W("07", "directos") - 0.2, m.boom(0.06, d=0.5, f0=140, f1=60))
m.poner(W("08", "batería") - 0.1, m.campana(0.05, 660, 1.6))
m.poner(0, m.archivo("musica.wav", 0.10), "mus")
m.finalizar()
