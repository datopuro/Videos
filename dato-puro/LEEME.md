# Dato Puro: cómo trabajar este canal (entrada para cualquier agente)

Canal de videos cortos verticales **Dato Puro** (@dato.puro) para Instagram, TikTok, YouTube Shorts y Facebook: el porqué de las cosas de todos los días, visto por dentro, con animación hecha con código. Este archivo es el punto de partida para quien tome el trabajo sin haber visto el chat original (por ejemplo Muse, cuando se acaben los créditos de Claude). Con este archivo y lo que enlaza se puede producir un video completo.

La carpeta `historias/` es de otro canal y no se toca. `comun/` es de los dos.

## Primer arranque (checklist para Muse u otro agente)
1. Clonar el repo y restaurar el kit (comando de abajo). Si no hay Linux con Chromium, el render no corre: avisar al usuario y trabajar solo guion o documentación.
2. Leer este archivo completo, luego solo lo que pida la tarea según el mapa de documentos.
3. Probar que el kit renderiza: `python3 render.py muestras galeria/franjas-2d 2 9` (2D, segundos) y revisar `galeria/franjas-2d/m/hoja.jpg`.
4. Abrir `guiones/INDICE.md` y el guion más reciente para no repetir estilo ni música.
5. Al terminar: commit en rama, PR, y esperar el "fusiona" del usuario.

## Quién es el usuario y cómo quiere que se le responda
- Responder en español, directo. **Cuestionar sus ideas y premisas**: si algo está mal, es falso o no va a funcionar, decírselo de frente. No darle la razón por cortesía.
- Es estudiante de ingeniería electrónica: lenguaje técnico preciso cuando el tema lo pide; respuestas largas solo si la complejidad las pide; si la consulta es directa, ir al grano.
- No narrar cada paso: avisar solo si algo cambia el resultado o hay un problema con el guion o el audio.

## Reglas del canal (no negociables)
- **Nunca desinformar.** Toda cifra sale de una fuente real leída o de un cálculo que se pueda mostrar. Las hipótesis se dicen como hipótesis.
- Porcentajes como "X de cada 10/100", nunca "%" suelto.
- Citas en pantalla con etiqueta de fuente, solo si están comprobadas al 100 %. Si la voz atribuye algo de más, se corrige en pantalla.
- No reproducir fotos reales con derechos, portadas, logos ni personajes: se recrean y se rotulan "recreación". No dibujar personas reales. Sin recomendaciones de libros en pantalla.
- Postura del usuario sobre derechos de autor (dic 2026): mencionar a un personaje o una frase conocida en la voz no es copiarlo, mientras no se muestre en imagen. En imagen sigue vigente la regla anterior.
- No repetir frases, recursos ni estilo del video anterior (ver `guiones/`).
- Voz: Gemini TTS (llega como WAV; se convierte a mp3). Guion de ~45 s, 100–120 palabras. Reglas completas en `docs/definicion-canal.md`, sección "Voz hablada".

## Mapa de documentos (en este orden, y solo lo necesario)
| Para qué | Documento |
|---|---|
| **Escribir un guion** | `docs/definicion-canal.md` completo (filtro de temas, voz hablada, lecciones de redacción, cierre) |
| **Hacer el video** (animación, audio, render, revisión, miniatura) | `docs/pipeline-produccion.md` y `kit/INDICE.md`. Solo esos dos al empezar |
| Firma de una función o detalle de un módulo | `kit/MODULOS.md`, `kit/RECETAS.md`: buscar con `grep -n`, no leer enteros |
| Un problema técnico (bloom, cámara, partículas, Blender) | `docs/lecciones-produccion.md`: buscar la palabra clave |
| Qué se hizo en el video anterior | `guiones/INDICE.md` y el guion más reciente (datos verificados con su fuente, recursos visuales, música y miniatura usados) |
| Herramientas compartidas (sonidos, música, íconos, retención…) | `../comun/LEEME.md`, solo si se van a usar |

**Equivalencias de rutas.** Estos documentos nacieron en un proyecto de claude.ai y mencionan `claude/…`, `kit/…` y `project_search`. En el repo: `claude/X.md` = `docs/X.md`; `kit/…` = `kit/…`; `claude/guion-<tema>-v1.md` = `guiones/<tema>.md`; `project_search` = `grep -rn "palabra" dato-puro/`.

## Restaurar el kit (un solo comando, sin leer archivos)
Nube (chat con Linux y Chromium):
```bash
git clone --depth 1 https://github.com/datopuro/Videos /home/claude/repo && ln -sfn /home/claude/repo/dato-puro/kit /home/claude/kit && bash /home/claude/kit/instalar.sh 2>&1 | tail -3
```
Laptop del usuario (RTX 4060): el kit ya está en `C:\dato-puro`; si hace falta, clonar el repo ahí y correr `python kit/instalar.py`. Con GPU: variable `KIT_GL=gpu` (≈5× más rápido). Elegir un modo por video y no mezclarlo al reanudar.

## Qué pide el usuario y qué se hace
1. **"Eres guionista de Dato Puro… TEMA: X"**: escribir el guion siguiendo `docs/definicion-canal.md`: verificación de máximo 5 líneas, guion en un solo bloque, fuentes con enlace real leído completo, frase más débil. Al terminar, guardar `guiones/<tema>.md` con el guion y los datos verificados con su fuente.
2. **Guion + mp3 (o WAV) de la voz**: hacer el video. En corto:
   1. Datos: si ya están verificados en `guiones/<tema>.md` o el usuario dice que ya los verificó, no volver a buscarlos; verificar solo lo que no tenga fuente anotada. Si algo es falso o exagerado, decirlo antes de animar.
   2. Verificar que el audio coincide con el guion (`transcribir.py`, `pausas.py`).
   3. Elegir estilo visual (distinto del video anterior) y hacer la escena.
   4. Hoja de muestras de 6 a 8 cuadros antes del render completo; revisión de coherencia rótulo por rótulo (sección 0 del pipeline); `lectura.py`.
   5. Render en segundo plano con 2 procesos (`render.py paralelo <carpeta> 2`), luego `render.py codificar`.
   6. Video final: primero `revisa_auto.py`, luego `revisa1fps.py` una sola vez. Entregar mp4 1080×1920 y miniatura (obligatoria y llamativa).
   7. Actualizar `guiones/<tema>.md` con lo que cambió: recursos, música (estilo y semilla), miniatura.
3. **"Textos para redes"** (en un chat aparte, como community manager): un texto por red: Instagram, TikTok, YouTube Shorts (título y descripción por separado, con "Voz generada con IA."), Facebook con hashtags. Si `sonidos/CREDITOS.txt` exige crédito, va en la descripción.

## Estilo visual (decisión del 9 dic 2026)
- El mecanismo es la estrella, sin presentador: la pieza se mueve todo el video. Tres estilos aprobados: **ilustración por franjas** (`kit/galeria/franjas-2d`; cielo en bandas, paleta corta, cámara 2D que revela el dato; no es pixel art, que sigue descartado), **2D tipo taller** (`kit/galeria/freno-2d`) y **3D low-poly de mundo continuo** (`kit/mod/ciudad3d.js`, `kit/galeria/ciudad-3d`). Ambos cuestan ~0.5 s por cuadro en la nube.
- El catálogo de estilos (`docs/definicion-canal.md`) es referencia, no obligación; se pueden mezclar estilos en un video. El kit es opcional: usarlo para lo que ya resuelve bien y crear lo que falte. La meta es variedad.
- Estilos 2D (sin WebGL ni bloom) cuando el tema no necesite 3D.

## Eficiencia (tiempo y tokens)
- `escena.html` se escribe completo una sola vez; después, solo ediciones puntuales.
- Hojas de muestras de 6 a 8 cuadros; nada de cuadros sueltos a resolución completa salvo para un rótulo dudoso.
- Render en segundo plano y esperar una sola vez; no consultar el avance cada pocos segundos.
- Si hay JSON de tiempos de ElevenLabs, `prep.py` lo detecta como `alineacion.json`. Con voz Gemini (WAV) no hay JSON: `alinear.py` solo existe en el kit de historias; en Dato Puro se parte de `pausas.py`.

## Cómo dejar el trabajo para el siguiente (obligatorio)
Si creas algo reutilizable (un módulo, una escena base, una herramienta):
1. Agrégalo a `kit/mod/` (o `comun/`), con una demo en `kit/galeria/<nombre>/`.
2. Anótalo en `kit/INDICE.md` (una línea o párrafo corto) y en `kit/MODULOS.md` (firmas).
3. Prueba que la demo renderiza (`render.py muestras kit/galeria/<nombre> 1 3`).
4. Commit pequeño y en español, en una rama, y PR a `main`. **No fusionar sin confirmación del usuario.**
5. Si cambias un documento de `docs/`, súbelo aquí; el usuario copia los cambios al proyecto de Claude (o al revés). **La fuente de verdad es este repo**; la copia del proyecto de Claude puede ir un paso atrás.

## Pendientes conocidos (dic 2026)
- Video de "frenar de 100 km/h": hay guion de 87 palabras (100 km/h; 42 m de reacción + 56 m de frenada = 98 m; 14 m a 50 km/h solo de frenada; ~140 m en mojado como rango). Comparar siempre frenada con frenada o total con total. Falta la voz.
- Datos de retención (IG, FB, TikTok, YouTube) que reunirá Muse: por reel, vistas, segundos vistos en promedio, cuántos de cada 100 lo deslizan al inicio, curva de retención o % a 1/3/5/10/20/30 s y al final, compartidos/guardados/comentarios, hora y duración. Prioridad: "¿A Puebla en 6 min?" contra microondas y Luna. Con eso se corre `comun/retencion.py` (ver `comun/LEEME.md`) y se decide si la regla de 100–120 palabras aplica solo a explicaciones.
- El video de frenar ya tiene dos bases: `galeria/franjas-2d` (distancias y seco/mojado) y `galeria/freno-2d` o `ciudad-3d` (el disco por dentro). Elegir una o mezclar.
- Por probar: estilo 2D luminoso (escalera de ajustes + control deslizante doble + tarjeta final con resumen).
- `ciudad3d` aún sin cofre ni puertas que se abren, interior ni otros tipos de coche.
- `guiones/` tiene los 6 videos más recientes (3 al 8 dic 2026). Los ≈45 anteriores, con sus datos verificados, siguen en el proyecto de Claude y se pueden exportar aquí.
