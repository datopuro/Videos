# Audio: de dónde sale y cómo se junta con el video

La voz **no está en el repo** ni se genera aquí: la graba el autor (ElevenLabs u otra herramienta) a partir del guion y la entrega en mp3 en cada chat. Sin ese mp3 no hay tiempos, ni boca, ni subtítulos, ni sonido: el video no se puede hacer.

Las escenas se dibujan sin sonido. El audio se arma aparte (`mezcla.wav`) y se pega al final, en `render.py codificar`. Los dos coinciden porque los tiempos de la escena (`C.cuando`) y los de la mezcla salen del mismo `timeline.json`.

## 1. Qué audio entrega el autor
| Archivo | Qué trae | Va en |
|---|---|---|
| mp3 del video completo | el texto continuo del guion (§1 de `historia-<titulo>-v1.md`), sin entradas ni cierres de reel | `<video>/voz_original.mp3` |
| mp3 de extras de reels | adelanto, entrada, cierre y compartir de cada reel (§2), cada línea en el orden del guion | `<video>_extras/extras_crudo.mp3` |
| sígueme (ya grabados, en el repo) | `kit/audio/sigueme_partes.mp3` (reels 1–3) y `kit/audio/sigueme_nuevas.mp3` (último reel) | se pegan al final de los extras |

Si un reel o un video no tiene extras, solo hace falta el primer mp3.

## 2. Preparar la voz (cada carpeta: completo y extras)
1. `guion.txt` con el texto tal cual se grabó, y `bloques.json` (ver INDICE, sección "Voz").
2. Solo extras: pegar los dos sígueme al final, con 0.4 s de silencio antes de cada uno, y agregar sus dos frases al final de `guion.txt`:
   ```
   ffmpeg -i extras_crudo.mp3 -i kit/audio/sigueme_partes.mp3 -i kit/audio/sigueme_nuevas.mp3 -filter_complex "[0:a]aresample=44100,aformat=channel_layouts=mono[a];[1:a]aresample=44100,aformat=channel_layouts=mono,adelay=400[b];[2:a]aresample=44100,aformat=channel_layouts=mono,adelay=400[c];[a][b][c]concat=n=3:v=0:a=1" -c:a libmp3lame -q:a 2 voz_original.mp3
   ```
3. `python3 kit/alinear.py <carpeta>` → `alineacion.json` (tiempo de cada palabra). Si la coincidencia baja de 85 %, el audio no es el del guion: avisar al autor antes de animar.
4. `python3 kit/prep.py <carpeta>` → `timeline.json` (lo que leen la escena y la mezcla) y `voz.f32` (la voz cruda, 44.1 kHz mono, que usa la mezcla).
   - Si `C.probarVoz` falla con "una palabra empieza antes que la anterior", el alineador encimó dos palabras por centésimas: corregir ese `start` en `alineacion.json` y volver a correr `prep.py`.

## 3. Música y efectos (todo CC0, sin internet)
- Música: `python3 comun/musica/fondo.py <carpeta>/musica.wav <duración_s> misterio <semilla>` (estilos: curioso, tension, calma, misterio). Cambiar la semilla entre videos para no repetir la misma pieza.
- Efectos: `python3 comun/sonidos.py buscar <palabra>` y `python3 comun/sonidos.py copiar <carpeta> <id>`. Ojo: `copiar` los deja en `<carpeta>/sonidos/`; pasarle la carpeta del video, no `.../sonidos`.

## 4. La mezcla: `mezcla.py` en la carpeta del video
```python
import sys, glob
sys.path.insert(0, "/home/claude/kit")
from sfx import Mezcla
B = "/home/claude/<video>"; m = Mezcla(B)               # lee timeline.json y voz.f32
S = lambda n: glob.glob(f"{B}/sonidos/{n}.*")[0]
m.poner(0, m.archivo(f"{B}/musica.wav", 0.08), "mus")    # música bajo la voz
m.golpe(t_frase, m.archivo(S("<id>"), 0.3))              # efecto en el segundo en que la voz dice algo
m.finalizar()                                            # escribe mezcla.wav
```
- `t_frase` se saca del `timeline.json` con la frase del guion (igual que `C.cuando` en la escena), nunca tecleando segundos.
- `finalizar()` suma voz + música + efectos, normaliza a −14 LUFS con pico real ≤ −1.5 dBFS y escribe `<carpeta>/mezcla.wav`. Imprime LUFS y pico: revisarlos. Niveles usados en los videos: música 0.06–0.10, efectos 0.2–0.4. Cómo elegir efectos: `SONIDO.md`.

## 5. Juntar audio y video
1. `python3 kit/render.py paralelo <carpeta> 2` → cuadros `fr/f_%06d.jpg` (sin sonido).
2. `python3 kit/render.py codificar <carpeta> <salida>.mp4` → busca `<carpeta>/mezcla.wav`; si existe, lo pega como AAC 192 kbps con `-shortest` (el más corto de los dos marca el final). **Si no hay `mezcla.wav`, el video sale mudo**, sin aviso de error: revisar que se corrió `mezcla.py` antes.
3. Para cambiar solo el sonido de un video ya hecho, no se vuelve a dibujar: `ffmpeg -i video.mp4 -i mezcla.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest nuevo.mp4`.

## 6. Reels (cortes del completo + extras)
Cada reel se arma con tramos del video completo y del video de extras (los dos ya con su audio): ADELANTO → ENTRADA → parte → CIERRE → COMPARTIR → SÍGUEME. Los límites de cada tramo salen de frases del guion (`timeline.json` de cada carpeta), con unas décimas de margen.
- Un archivo por tramo, recodificado con los mismos ajustes (libx264, mismo tamaño y fps, AAC 44.1 kHz), y luego `ffmpeg -f concat -safe 0 -i lista.txt -c copy reel_n.mp4`. Un solo `filter_complex` con todos los cortes se queda sin memoria en la nube.
- Si el cierre repite la última frase de la parte, cortar la parte una frase antes para que no se oiga dos veces.
