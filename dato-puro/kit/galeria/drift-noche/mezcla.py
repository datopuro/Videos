import sys, json
import numpy as np
sys.path.insert(0, "/home/claude/kit")
from sfx import Mezcla, SR
m = Mezcla(".", semilla=11)
W, S = m.W, m.S
TL = json.load(open("timeline.json"))
TOT = TL["total"]
seg = lambda b, i: TL["bloques"][b]["segmentos"][i]["ini"]
fin = lambda b: TL["bloques"][b]["segmentos"][-1]["fin"]
mid = lambda a, b: (fin(a) + S(b)) / 2
C = [mid("01", "02"), mid("02", "03"), mid("03", "04"), mid("04", "05"), mid("05", "06"), mid("06", "07"), mid("07", "08")]
r = np.random.default_rng(4)


def ruido(n, k):
    x = r.standard_normal(n)
    for _ in range(2):
        x = m.lp(x, k)
    return x / max(np.abs(x).max(), 1e-9)


def env(n, a=0.25, z=0.4):
    t = np.arange(n) / SR
    d = n / SR
    return np.clip(t / a, 0, 1) * np.clip((d - t) / z, 0, 1)


def chirrido(d, amp, f=1150):
    n = int(d * SR)
    t = np.arange(n) / SR
    tono = np.sin(2 * np.pi * (f + 90 * np.sin(2 * np.pi * 2.3 * t) + 40 * np.sin(2 * np.pi * 7.1 * t)) * t) * 0.3
    return amp * (0.7 * ruido(n, 5) + tono) * env(n)


def motor(d, amp, curva):
    n = int(d * SR)
    t = np.arange(n) / SR
    f = np.interp(t, [p[0] for p in curva], [p[1] for p in curva])
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = 0.45 * np.sin(ph) + 0.25 * np.sin(2 * ph) + 0.18 * np.sign(np.sin(ph)) + 0.1 * np.sin(3 * ph)
    return amp * m.lp(x, 4) * env(n, 0.2, 0.3)


def humo(d, amp):
    n = int(d * SR)
    return amp * ruido(n, 40) * env(n, 0.4, 0.6)


tPed = W("04", "pie") - 0.35
tP, tSu = W("05", "pisas"), W("05", "sueltas")
tG, tAz, tRep = W("06", "golpe"), W("06", "azotarse") - 0.25, W("06", "o") - 0.12
tRe = W("07", "rebota")

for c in C:
    m.poner(c - 0.3, m.whoosh(0.6, 0.1))

m.poner(0, motor(C[2] + 0.2, 0.05, [(0, 150), (1.5, 165), (6, 160), (C[2], 158)]))
m.poner(0.1, chirrido(C[2], 0.032))
m.poner(0, humo(C[2] + 0.3, 0.03))
m.poner(C[2], motor(tPed - C[2] + 0.2, 0.045, [(0, 158), (2, 162)]))
m.poner(C[2], chirrido(tPed - C[2], 0.025))
m.poner(tPed, motor(C[3] - tPed, 0.022, [(0, 110), (W("04", "acelerador") - tPed, 115), (C[3] - tPed, 150)]))
m.poner(W("04", "acelerador") - 0.1, m.click(0.06))
d4 = C[4] - C[3]
m.poner(C[3], motor(d4, 0.05, [(0, 150), (tP - C[3], 150), (tP + 0.5 - C[3], 205), (tSu - C[3], 210), (tSu + 0.6 - C[3], 135), (d4, 135)]))
m.poner(C[3], chirrido(tSu - C[3] + 0.6, 0.032, 1250))
m.poner(tSu + 0.4, chirrido(C[4] - tSu - 0.4, 0.016, 1000))
m.poner(C[4], motor(tG - C[4] + 0.05, 0.05, [(0, 158), (tG - C[4], 160)]))
m.poner(C[4], chirrido(tG - C[4], 0.03))
m.poner(tG, motor(C[5] - tG, 0.04, [(0, 160), (0.25, 85), (C[5] - tG, 80)]))
m.poner(tG - 0.02, m.click(0.05))
m.poner(tAz, chirrido(0.9, 0.05, 1400))
m.poner(tAz + 0.35, m.boom(0.05, d=0.4, f0=120, f1=60))
m.poner(tRep - 0.1, m.whoosh(0.3, 0.12, 80))
m.poner(tRep + 0.1, chirrido(C[5] - tRep, 0.045, 1300))
m.poner(C[5], motor(C[6] - C[5], 0.045, [(0, 155), (C[6] - C[5], 150)]))
m.poner(C[5], chirrido(tRe - C[5], 0.028))
m.poner(tRe - 0.1, chirrido(1.8, 0.05, 1450))
m.poner(C[6], motor(TOT - C[6], 0.045, [(0, 158), (3, 165), (TOT - C[6], 150)]))
m.poner(C[6] + 0.2, chirrido(TOT - C[6] - 0.4, 0.028))
m.poner(C[6], humo(TOT - C[6], 0.025))
m.poner(W("08", "equilibrar") - 0.05, m.campana(0.05, 880, 2.0))
m.poner(0, m.archivo("musica.wav", 0.11), "mus")
m.finalizar()
