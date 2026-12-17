import sys, glob, json, re, unicodedata
sys.path.insert(0, "/home/claude/kit")
from sfx import Mezcla
B = "/home/claude/video"; m = Mezcla(B)
W = json.load(open(f"{B}/alineacion.json"))["words"]
nz = lambda s: re.sub(r"[^a-z0-9ñ ]", "", "".join(c for c in unicodedata.normalize("NFD", s.lower()) if unicodedata.category(c) != "Mn")).strip()
WN = [nz(w["text"]) for w in W]
def T(fr, vez=1):
    q = nz(fr).split(); c = 0
    for i in range(len(WN) - len(q) + 1):
        if WN[i:i + len(q)] == q:
            c += 1
            if c == vez: return W[i]["start"]
    raise SystemExit("no encuentro " + fr)
S = lambda n: glob.glob(f"{B}/sonidos/{n}.*")[0]
m.poner(0, m.archivo(f"{B}/musica.wav", 0.08), "mus")
m.golpe(T("la tiró de la bici"), m.archivo(S("kenney-impact-impact-metal-heavy-002"), 0.35))
m.golpe(T("y la metió a su carro") + 0.6, m.archivo(S("looneybits-engine-start-generic-car-startengine"), 0.25))
m.golpe(T("Cuando por fin la subió"), m.archivo(S("looneybits-engine-start-generic-car-startengine"), 0.22))
t0, t1 = T("Contó los escalones"), T("diecinueve") + 0.6
for i in range(19): m.golpe(t0 - 0.2 + i * (t1 - t0 + 0.2) / 18.5, m.archivo(S("kenney-impact-footstep-concrete-000"), 0.16))
m.golpe(T("cuando él la dejó entrar al baño"), m.archivo(S("rubberduck-general-100-2-sfx100v2-door-02"), 0.25))
m.golpe(T("pensó que mentía") + 0.3, m.archivo(S("rubberduck-general-100-2-sfx100v2-wood-hit-01"), 0.3))
m.golpe(T("Se declaró culpable") + 0.4, m.archivo(S("rubberduck-general-100-2-sfx100v2-wood-hit-01"), 0.35))
m.golpe(T("Ahora necesita que alguien le crea") + 0.5, m.archivo(S("rubberduck-general-100-2-sfx100v2-wood-hit-01"), 0.3))
m.finalizar()
