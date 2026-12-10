import sys, json
import numpy as np
sys.path.insert(0, "/home/claude/kit")
from sfx import Mezcla, SR
m = Mezcla(".", semilla=5)
W, S = m.W, m.S
TL = json.load(open("timeline.json"))
TOT = TL["total"]
seg = lambda b, i: TL["bloques"][b]["segmentos"][i]["ini"]
fin = lambda b: TL["bloques"][b]["segmentos"][-1]["fin"]
ids = ["01", "02", "03", "04", "05", "06", "07", "08", "09"]
C = [(fin(ids[i]) + S(ids[i + 1])) / 2 for i in range(8)]
r = np.random.default_rng(2)


def zumbido(d, amp):
    n = int(d * SR); t = np.arange(n) / SR
    x = np.sign(np.sin(2 * np.pi * 118 * t)) * 0.4 + np.sin(2 * np.pi * 236 * t) * 0.3 + 0.15 * r.standard_normal(n)
    e = np.clip(t / 0.05, 0, 1) * np.clip((d - t) / 0.2, 0, 1)
    return amp * m.lp(x, 3) * e


def latido(amp):
    n = int(0.35 * SR); t = np.arange(n) / SR
    a = np.sin(2 * np.pi * 55 * t) * np.exp(-t * 22)
    b = np.sin(2 * np.pi * 48 * (t - 0.14)) * np.exp(-np.clip(t - 0.14, 0, None) * 26) * (t > 0.14) * 0.7
    return amp * (a + b)


def ritmo(t):
    pts = [(0, 1.25), (W("04", "late") - 0.2, 1.25), (W("04", "lento") + 0.4, 0.62), (C[3], 0.62), (C[3] + 0.01, 1.2), (W("05", "cae") - 0.2, 1.1), (W("05", "desmayas"), 0.55), (C[4], 1.2)]
    xs, ys = zip(*pts)
    return float(np.interp(t, xs, ys))


m.poner(0.0, zumbido(C[0] - 0.1, 0.035))
t = S("03") - 0.3
while t < C[4] - 0.2:
    m.poner(t, latido(0.16 if t < C[3] else 0.13))
    t += 1 / ritmo(t)
for c in C:
    m.poner(c - 0.25, m.whoosh(0.5, 0.08))
for b, w in [("06", "agujas"), ("06", "dolor"), ("06", "calor"), ("06", "fatiga"), ("06", "deshidratación"), ("08", "calor"), ("08", "sudor"), ("08", "náuseas"), ("08", "visión"), ("09", "acuéstate"), ("09", "sube"), ("09", "levántate"), ("03", "agujas"), ("03", "dolor"), ("03", "estrés")]:
    m.poner(W(b, w) - 0.1, m.click(0.05))
m.poner(W("05", "desmayas") - 0.05, m.boom(0.06, d=0.8, f0=90, f1=40))
m.poner(W("02", "miedo") - 0.05, m.click(0.06))
m.poner(0, m.archivo("musica.wav", 0.10), "mus")
m.finalizar()
