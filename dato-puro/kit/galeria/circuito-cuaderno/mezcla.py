import sys, json
import numpy as np
sys.path.insert(0, "/home/claude/kit")
from sfx import Mezcla, SR
m = Mezcla(".", semilla=29)
W, S = m.W, m.S
TL = json.load(open("timeline.json"))
fin = lambda b: TL["bloques"][b]["segmentos"][-1]["fin"]
mid = lambda a, b: (fin(a) + S(b)) / 2
CORTES = [mid("01", "02"), mid("02", "03"), mid("03", "04"), mid("05", "06"), mid("06", "07"), mid("07", "08"), mid("08", "09")]
PI = np.pi
r = np.random.default_rng(3)

def marcha(d, amp, f_pulso=4.2, lento=1.0):
    n = int(d * SR); t = np.arange(n) / SR
    ruido = m.lp(m.lp(r.standard_normal(n), 25), 25)
    ruido /= max(np.abs(ruido).max(), 1e-9)
    zumbido = 0.5 * np.sin(2 * PI * 95 * lento * t) + 0.3 * np.sin(2 * PI * 190 * lento * t)
    pul = 0.55 + 0.45 * np.sin(2 * PI * f_pulso * lento * t) ** 2
    env = np.clip(t / 0.05, 0, 1) * np.clip((d - t) / 0.15, 0, 1)
    return amp * (0.6 * ruido + 0.4 * zumbido) * pul * env

def motor(d, amp):
    n = int(d * SR); t = np.arange(n) / SR
    x = 0.6 * np.sin(2 * PI * 32 * t) + 0.3 * np.sin(2 * PI * 64 * t + 1) + 0.2 * m.lp(r.standard_normal(n), 40)
    env = np.clip(t / 0.2, 0, 1) * np.clip((d - t) / 0.4, 0, 1)
    return amp * x * env

for c in CORTES:
    m.poner(c - 0.3, m.whoosh(0.6, 0.1))
m.poner(0.25, m.click(0.08))
m.poner(0.4, marcha(C := (CORTES[0] - 0.45), 0.06))
m.poner(W("02", "llave") + 0.05, m.click(0.07))
m.poner(W("02", "empuja"), marcha(W("02", "prenda") - W("02", "empuja") + 0.2, 0.05))
m.poner(W("02", "prenda") + 0.1, motor(CORTES[1] - W("02", "prenda"), 0.08))
m.poner(S("04") - 0.2, m.click(0.06))
m.poner(W("04", "cientos"), m.boom(0.08, d=0.4, f0=120, f1=60))
m.poner(W("07", "cifra"), m.bip(0.04, 1200))
m.poner(W("08", "menos"), m.bip(0.04, 900))
m.poner(CORTES[6] + 0.1, marcha(fin("09") - CORTES[6] + 0.6, 0.05, f_pulso=2.4, lento=0.75))
m.poner(0, m.archivo("musica.wav", 0.1), "mus")
m.finalizar()
