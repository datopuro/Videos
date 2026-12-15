# Canal de historias (en preparación)

Aquí va el kit del canal de historias animadas, en `historias/kit/` (render.py, prep.py, sfx.py, kit.js, mod/caricatura.js, revisa.py…).

La voz de cada video es un mp3 externo que entrega el autor; cómo se prepara, se mezcla y se junta con el video está en `kit/AUDIO.md`.

## Experimentos y demos visuales 2D / 2.5D

- **IA local 2D consistente + Blender Toon:** [`experimentos/ia_local_2d/README.md`](experimentos/ia_local_2d/README.md) — pipeline local (\$0 en RTX 4060) con `flat-2d-animerge` + AnimateDiff + ControlNet OpenPose + IP-Adapter, biblioteca reutilizable de personajes (`Valeria`), utilería y poses, más prueba de Blender 5.2 + Mixamo en shader 2D Toon.
- **Demos 2.5D e híbrido en el motor HTML del kit:**
  - [`kit/escenas/demo25d/`](kit/escenas/demo25d/) — demo vertical 1080×1920 con ilustración 2.5D, paralaje y subtítulos (`ESTILO_25D.md`).
  - [`kit/escenas/demo25d_v2/`](kit/escenas/demo25d_v2/) — demo estilo animación francesa 2D con sprites (`ESTILO_2D_FLUIDO.md`).
  - [`kit/escenas/demo_hibrido/`](kit/escenas/demo_hibrido/) — fondos ilustrados 2D + rig articulado por código.
