import sys, json
import numpy as np
sys.path.insert(0, "/home/claude/kit")
from sfx import Mezcla, SR
m = Mezcla(".", semilla=7)
W, S = m.W, m.S
TL = json.load(open("timeline.json"))
fin = lambda b: TL["bloques"][b]["segmentos"][-1]["fin"]
mid = lambda a, b: (fin(a) + S(b)) / 2
C = [mid("02", "03"), mid("03", "04"), mid("04", "05"), mid("05", "06"), mid("06", "07")]
r = np.random.default_rng(4)
def rodar(d, amp):
    n = int(d * SR); t = np.arange(n) / SR
    x = m.lp(m.lp(r.standard_normal(n), 14), 14); x /= max(np.abs(x).max(), 1e-9)
    return amp * x * np.clip(t / 0.3, 0, 1) * np.clip((d - t) / 0.3, 0, 1)
def zumbido(d, amp):
    n = int(d * SR); t = np.arange(n) / SR
    env = np.clip(t / 0.2, 0, 1) * np.clip((d - t) / 0.3, 0, 1)
    return amp * (np.sin(2 * np.pi * 180 * t) + 0.4 * np.sin(2 * np.pi * 360 * t)) * env
for c in C:
    m.poner(c - 0.3, m.whoosh(0.6, 0.1))
m.poner(0, rodar(C[0], 0.04))
m.poner(W("03", "punto"), m.click(0.05)); m.poner(W("03", "toca"), m.click(0.05))
m.poner(C[1], rodar(C[3] - C[1], 0.025))
m.poner(W("06", "ayudar") - 0.3, zumbido(1.3, 0.012))
m.poner(W("07", "revisa"), m.bip(0.04, 1300))
m.poner(0, m.archivo("musica.wav", 0.1), "mus")
m.finalizar()
