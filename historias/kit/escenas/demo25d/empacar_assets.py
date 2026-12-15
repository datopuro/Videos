"""Empaca las imágenes de demo25d/assets/ dentro de datos.json (base64)
para que kit/render.py las inyecte automáticamente en D.datos sin modificar el kit.
Uso: python empacar_assets.py
"""
import base64
import json
import os

DIR = os.path.dirname(os.path.abspath(__file__))
ASSETS = os.path.join(DIR, "assets")
MIME = {"jpg": "image/jpeg", "jpeg": "image/jpeg", "png": "image/png", "webp": "image/webp"}

out = {"assets": {}}
for arch in sorted(os.listdir(ASSETS)):
    if "." not in arch:
        continue
    ext = arch.rsplit(".", 1)[-1].lower()
    if ext not in MIME:
        continue
    clave = arch.rsplit(".", 1)[0]
    with open(os.path.join(ASSETS, arch), "rb") as f:
        b64 = base64.b64encode(f.read()).decode("ascii")
    out["assets"][clave] = f"data:{MIME[ext]};base64,{b64}"

dest = os.path.join(DIR, "datos.json")
with open(dest, "w", encoding="utf-8") as f:
    json.dump(out, f)
print(f"empacados {len(out['assets'])} assets en {dest} ({os.path.getsize(dest) // 1024} KB)")
