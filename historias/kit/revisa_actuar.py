"""Revisa la actuación de una escena ANTES de renderizar: corre cada cuadro sin tomar captura y junta los avisos de
mod/actuar.js (mano que no alcanza, objeto que tapa la cara o atraviesa el piso, pie que se despega, saltos de un
cuadro). Uso: python3 kit/revisa_actuar.py <carpeta_escena>. Sale con código 1 si hay avisos.
Referencias:
https://playwright.dev/python/docs/evaluating : correr renderAt(t) en la página sin captura, cuadro por cuadro.
"""
import json
import re
import sys
import os
from playwright.sync_api import sync_playwright

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import render


def rangos(ts, fps):
    out, ini, ant = [], None, None
    for t in ts:
        if ini is None:
            ini = ant = t
        elif t - ant > 1.5 / fps:
            out.append((ini, ant)); ini = t
        ant = t
    if ini is not None:
        out.append((ini, ant))
    return out


def main(base):
    base = os.path.abspath(base)
    fmt = render.formato(base)
    fps = fmt["fps"]
    total = json.load(open(f"{base}/timeline.json"))["total"]
    with sync_playwright() as p:
        b, pg = render.abrir(p, base, fmt)
        avisos = pg.evaluate("""([n, fps]) => { const out = []; if (!C.avisosActuar) return null; C.avisosActuar();
            for (let i = 0; i < n; i++) { renderAt(i / fps); out.push(...C.avisosActuar()); } return out; }""", [int(total * fps), fps])
        b.close()
    if avisos is None:
        print("la escena no carga mod/actuar.js: nada que revisar")
        return 0
    if not avisos:
        print(f"actuación sin avisos ({int(total * fps)} cuadros)")
        return 0
    grupos = {}
    for a in avisos:
        grupos.setdefault((a["quien"], re.sub(r"\(.*?\)", "", a["msg"]).replace("  ", " ").strip()), []).append(a["t"])
    for (quien, msg), ts in sorted(grupos.items(), key=lambda x: min(x[1])):
        rs = rangos(sorted(set(ts)), fps)
        txt = ", ".join(f"{a:.2f}" if a == b else f"{a:.2f}–{b:.2f}" for a, b in rs[:8]) + (" …" if len(rs) > 8 else "")
        print(f"{quien}: {msg}  ->  {txt}")
    print(f"{len(grupos)} tipo(s) de aviso: corregir antes de renderizar")
    return 1


if __name__ == "__main__":
    sys.exit(main(sys.argv[1]))
