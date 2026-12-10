# Instrucciones para agentes (Claude, Gemini/Antigravity, Muse u otro)
- Canal de historias animadas en vertical. Respuestas y textos en español.
- Para animar: leer `kit/INDICE.md` y `kit/COMO_ANIMAR.md`. El ejemplo aprobado está en `kit/escenas/natascha/` y sus fotogramas en `referencias/natascha/`.
- Objetos solo de `kit/mod/utileria.js` y fondos solo de `C.lugar`. Para agregar alguno, seguir `kit/UTILERIA.md`.
- Usar fotos reales de lugares (dominio público o CC0) como fondo, con crédito. Nunca fotos de las personas de la historia.
- No tocar `dato-puro/` (es otro proyecto). Los cambios al kit van en una rama con PR; no se fusionan sin la confirmación del usuario.

## Windows
Usa `python` (no `python3`). Instala con `historias/kit/instalar.ps1`. Los scripts ya leen y escriben en UTF-8 y alinear.py baja el modelo de voz solo (650 MB, tarda varios minutos la primera vez). No hay `ln -sfn`: trabaja dentro de `historias/kit`.
