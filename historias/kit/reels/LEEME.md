# Reels, sígueme y miniaturas

Guía corta para armar el video completo, los reels y las miniaturas de una historia.

## Voz
- La voz que se graba NO lleva el sígueme. Se graba el texto completo y, al final, las entradas y cierres de los reels, en un solo mp3.
- Los sígueme ya grabados están en `kit/audio/`:
  - `sigueme_partes.mp3`: al final de cada reel que tiene siguiente parte.
  - `sigueme_nuevas.mp3`: al final del último reel.
- Se pegan al armar, sobre el último cuadro congelado y con la etiqueta de sígueme encima. No hay que editar el mp3 de la voz.

## Armar (ejemplo completo: `kit/escenas/lisa/armar.py`)
1. Renderizar la escena entera (texto completo + extras) y codificar `master.mp4` con la mezcla.
2. En `armar.py`, cambiar solo:
   - `B` (carpeta del video) y `OV` (carpeta de etiquetas).
   - El diccionario `seg`: frase con que empieza y termina cada parte (`p1`, `p2`, `p3`), cada entrada (`e2`, `e3`) y cada cierre (`c1`, `c2`). Los tiempos salen solos de `alineacion.json`.
   - Las llamadas `armar(...)` del final: el orden de cada reel y su sígueme.
3. Salen: video completo (con "HISTORIA REAL" los primeros 3 s) y un mp4 por reel (con "PARTE n DE N", entrada, parte, cierre y sígueme).

## Etiquetas (`kit/reels/ov/`)
- `parteN.png`, `real.png`, `sigueme.png` (siguiente parte), `sigueme3.png` (más historias). PNG 1080×1920 transparentes.
- Para otro número de partes: `python3 kit/reels/etiquetas.py <carpeta_salida> <partes>`.

## Miniaturas (ejemplo: `kit/escenas/lisa/portada.html`)
- Es la escena del video con `renderAt` cambiado: `t = 1, 2, 3` son las portadas de los reels y `t = 4` es la base de la del video completo.
- Plantilla: borde rojo (`borde`), franja roja con el dato (`franja`), título amarillo de 2–3 palabras (`titulo`) y `parte(n)`.
- Se renderiza con `python3 kit/render.py muestras <carpeta> 1 2 3 4`. La horizontal (1280×720) se recorta de la 4 y se le pone el texto con PIL.
- Nunca revelar el desenlace en la portada.

## Fotos de fondo (ejemplo: `kit/escenas/lisa/fotos/`)
- Solo dominio público. Cada foto con su URL, licencia y autor en `fotos/fuentes.json`.
- En pantalla: crédito y "FOTO DE REFERENCIA".
- Fuente que sí funciona: la API de Wikimedia Commons filtrando `incategory:PD-Highsmith`. loc.gov pide verificación humana.

## Video ya animado por fuera (ejemplo: `reels/video_externo/armar_desde_video.py`, Fawzia Koofi)
- Entra: el mp4 terminado (sin subtítulos) y la voz completa con los extras al final.
- Si el audio del video no trae alguna frase del guion (pasó con los ganchos de las partes 2 y 3), se alinea por separado: `alineacion.json` con el audio del video + extras, `alineacion_wav.json` con la voz original, y los ganchos se toman de esa voz.
- Subtítulos: PNG con el estilo de `C.subtitulos` (Poppins SemiBold 65 px, caja #0c0d12 al 66 %, centro en 74 % del alto) pegados con el demuxer concat.
- Entrada de cada reel: miniatura de esa parte 1.6 s con zoom lento, sin subtítulos ni etiquetas encima, y después tomas del final de la parte anterior. El gancho va sobre tomas de esa misma parte.
- Sígueme: último cuadro congelado + `kit/audio/sigueme_*.mp3` + etiqueta.
