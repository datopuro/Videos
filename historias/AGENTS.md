# Instrucciones para agentes (Claude, Gemini/Antigravity, Muse u otro)
- Canal de historias animadas en vertical. Respuestas y textos en español.
- Si te dan una carpeta con audio y guion y piden el video, sigue `PROCEDIMIENTO_VIDEO.md` completo.
- Para animar: leer `kit/INDICE.md` y `kit/COMO_ANIMAR.md`. El ejemplo aprobado está en `kit/escenas/natascha/` y sus fotogramas en `referencias/natascha/`.
- Objetos solo de `kit/mod/utileria.js` y fondos solo de `C.lugar`. Para agregar alguno, seguir `kit/UTILERIA.md`.
- Usar fotos reales de lugares (dominio público o CC0) como fondo, con crédito. Nunca fotos de las personas de la historia.
- No tocar `dato-puro/` (es otro proyecto). Los cambios al kit van en una rama con PR; no se fusionan sin la confirmación del usuario.

## Windows
Usa `python` (no `python3`). Instala con `historias/kit/instalar.ps1`. Los scripts ya leen y escriben en UTF-8 y alinear.py baja el modelo de voz solo (650 MB, tarda varios minutos la primera vez). No hay `ln -sfn`: trabaja dentro de `historias/kit`.

## Revisión antes de entregar un video (errores vistos en las demos)
- Tercio inferior vacío o negro: el fondo debe cubrir todo el cuadro.
- Fondo sin lo que dice la narración (río, niebla, puente): si se menciona, se ve.
- Primeros 3 s estáticos: debe haber movimiento o peligro desde el inicio.
- Personaje con los brazos colgando cuando sostiene algo: usar poses con la mano en el objeto.
- Textos chicos o sobre zonas claras (sol, cielo): poner sombra o moverlos.
- Videos con grano por cuadro: codificar con `-crf 23 -maxrate 12M -bufsize 24M` (hasta 1 min) o `-crf 24 -maxrate 8M -bufsize 16M` (más largos).
- Siempre correr `revisa_nombres.py`, `revisa_auto.py` y mirar una hoja a 1 fps.
