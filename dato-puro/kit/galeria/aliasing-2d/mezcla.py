import sys, json
import numpy as np
sys.path.insert(0, "/home/claude/kit")
from sfx import Mezcla, SR
m = Mezcla(".", semilla=41)
W, S = m.W, m.S
TL = json.load(open("timeline.json"))
fin = lambda b: TL["bloques"][b]["segmentos"][-1]["fin"]
mid = lambda a, b: (fin(a) + S(b)) / 2
C = [mid("01", "02"), mid("02", "03"), mid("03", "04"), mid("04", "05"), mid("05", "06"), mid("06", "07"), mid("07", "08")]
r = np.random.default_rng(8)

def rodar(d, amp):
    n = int(d * SR); t = np.arange(n) / SR
    x = m.lp(m.lp(r.standard_normal(n), 12), 12); x /= max(np.abs(x).max(), 1e-9)
    env = np.clip(t / 0.15, 0, 1) * np.clip((d - t) / 0.2, 0, 1)
    return amp * x * env

for c in C:
    m.poner(c - 0.3, m.whoosh(0.6, 0.11))
m.poner(0, rodar(C[0], 0.05))
m.poner(W("02", "toma"), m.click(0.09))
t = C[1] + 0.0
while t < C[2]:
    m.poner(t, m.click(0.035)); t += 0.6
t = C[2]
live = W("04", "llanta") - 0.1
while t < live:
    m.poner(t, m.click(0.05)); t += 2.4
m.poner(live, rodar(C[3] - live, 0.05))
m.poner(C[3], rodar(C[4] - C[3], 0.045))
m.poner(W("06", "41"), m.bip(0.04, 1400))
m.poner(C[6], rodar(TL["total"] - C[6], 0.035))
m.poner(0, m.archivo("musica.wav", 0.1), "mus")
m.finalizar()
