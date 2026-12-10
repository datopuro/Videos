> **Nota para quien lo lea fuera del proyecto de Claude (Muse u otro agente).** Este documento es copia del que vive en el proyecto "videos" de claude.ai. Equivalencias: `claude/X.md` = `dato-puro/docs/X.md`; `kit/INDICE.md`, `kit/MODULOS.md` y `kit/RECETAS.md` = `dato-puro/kit/…`; `project_search` = `grep -rn "palabra" dato-puro/docs dato-puro/kit`; `claude/guion-<tema>-v1.md` = `dato-puro/guiones/<tema>.md` (si no existe ahí, pedirlo al usuario). "Subir a `claude/`" = hacer commit en esta carpeta. Entrada general: `dato-puro/LEEME.md`.

# Pipeline de producción Dato Puro (v14, 15 nov 2026, versión corta)

**Al empezar un chat de animación leer SOLO este documento y `kit/INDICE.md`.** `kit/MODULOS.md`, `kit/RECETAS.md`, `claude/lecciones-produccion.md` y `claude/definicion-canal.md` son de consulta: se buscan con `project_search` (nombre de la función, palabra clave del problema o "Catálogo de estilos") y se lee solo lo necesario.

## A. Reglas de ahorro de tokens (10 nov 2026, del usuario: el consumo por video se triplicó)
Medido: restaurar el kit completo archivo por archivo son ≈118 KB (raíz 54, módulos 50, galería 13) que entran al leer y salen otra vez al escribir, más 17 KB de MODULOS y RECETAS. Todo eso además se vuelve a cobrar en cada paso del chat.
1. **Restaurar sin pasar el contenido por el chat** (sección 1). Nunca copiar un archivo del kit leyéndolo y reescribiéndolo.
2. **No volver a verificar lo ya verificado.** Si existe `claude/guion-<tema>-v1.md` con datos verificados (o el usuario dice que ya verificó), partir de ahí sin buscar en la web. Solo se verifica lo que no tenga fuente anotada.
3. **`escena.html` se escribe completo una sola vez.** Después, solo ediciones puntuales (Edit); nunca reescribir el archivo entero para un ajuste.
4. **No leer el código de los módulos ni las demos** si `INDICE.md` alcanza. Si falta la firma de una función: `grep -n "nombre" kit/mod/x.js` o `project_search`, no el archivo entero.
5. **Imágenes**: una hoja de muestras de 6 a 8 cuadros por ronda; no abrir cuadros sueltos a resolución completa salvo para comprobar un rótulo dudoso. En el video final, primero `revisa_auto.py` (texto) y luego las hojas de 1 fps una sola vez.
6. **Render**: lanzar en segundo plano y esperar una vez; no consultar el avance cada pocos segundos.
7. **Salidas de comandos**: terminar con `| tail -5` los comandos que impriman mucho (npm, pip, ffmpeg).
8. Un video por chat. Los textos para redes se piden en otro chat a partir del `guion-<tema>-v1.md`.

## 0. REGLA OBLIGATORIA: revisión de coherencia (31 oct 2026, del usuario)
Antes del render completo se confirma que lo que se ve coincide con lo esperado. No basta con que la hoja "se vea bien":
1. **Lista de lo que debe verse en cada escena** (objeto, rótulo, color/resaltado, cifra) a partir del guion y los datos verificados.
2. **Revisar cada cuadro de la hoja contra esa lista, rótulo por rótulo**: cada etiqueta pegada a SU objeto y no al vecino, el resaltado sobre el elemento correcto, textos, cifras, nombres y fuentes exactamente como lo verificado, y la voz de ese momento correspondiendo a lo que se ve.
3. Con rótulos de varios objetos juntos (rejillas, gráficas, listas), una muestra ampliada de esa zona.
4. **Objetos físicos con sentido**: conexiones reales (clavija completa en una toma), nada atravesando otra cosa, nada flotando, nada tapando el sujeto, ninguna toma casi negra o vacía.
5. **Video final, completo**:
   a) `revisa_auto.py video.mp4` revisa TODOS los cuadros y responde en pocas líneas: tramos casi negros, tomas fijas de más de 5 s, cuadros sueltos (parpadeo o cuadro fuera de orden), saltos que no son corte, y la lista de cortes. Comprobar que los cortes coincidan con las transiciones planeadas y sacar muestras solo de los tiempos con aviso. Una sacudida de cámara intencional (trabas, choques) sale como "cuadro suelto": comprobarlo con una muestra y no confundirlo con parpadeo.
   b) `revisa1fps.py video.mp4 carpeta` saca un cuadro por segundo en hojas de 20 rotuladas desde `00s`. Revisar todas las hojas con los puntos 2 a 4. Las transiciones son donde más se escapan errores.
6. Al entregar, decir que se hizo esta revisión y qué se corrigió.

Origen de la regla: en "arroz" un rótulo quedó sobre el frasco vecino; en "consumo en espera" los cables entraban sin clavija y un mueble tapaba la toma.

## 1. Dónde se produce
- **Local (lo más barato)**: Claude Code en `C:\dato-puro` (RTX 4060, Blender, ffmpeg, Node, Playwright). El kit ya está ahí: no se restaura nada. `python kit/...`, `instalar.py`, `KIT_GL=gpu`.
- **Nube (chat de claude.ai)**: el kit vive en el repo público `datopuro/Videos`, carpeta `dato-puro/kit/` (la carpeta `historias/` es de otro proyecto: no tocarla; `comun/` es de los dos). Restaurar con un solo comando:
  `git clone --depth 1 https://github.com/datopuro/Videos /home/claude/repo && ln -sfn /home/claude/repo/dato-puro/kit /home/claude/kit && bash /home/claude/kit/instalar.sh 2>&1 | tail -3`
  `instalar.sh` arma `three_plus.js`, `fuente.json`, `mod/mapa.js` e instala lo que falte (npm funciona, el CDN no). Chromium y Playwright ya vienen: no correr `playwright install`. `probar.py` solo después de cambiar el kit.
  Si GitHub no responde: restaurar solo la raíz de `kit/*` del proyecto y los módulos que use el video, sin `galeria/` ni los `.md`.
  En la nube, patentimages.storage.googleapis.com (dibujos de patentes) está bloqueado: si hace falta un dibujo de patente, pedírselo al usuario.
- **Cambios al kit**: subirlos a `dato-puro/kit/` del repo (y copiarlos a `C:\dato-puro\kit`); si no, el siguiente chat baja la versión vieja.

## 2. Flujo por video
Carpeta del video con `voz_original.mp3` (y `alineacion.json` si existe) y `guion.txt`. Si la voz llega en WAV (Gemini, ver `claude/voz-gemini.md`): `ffmpeg -i voz.wav -ar 44100 -b:a 256k voz_original.mp3`; no trae JSON de tiempos.
1. **Datos**: ver regla A.2. Si algo del guion está mal o exagerado, decirlo antes de animar.
2. **Audio (primero transcribir)**: `transcribir.py voz_original.mp3` (Whisper small con sherpa-onnx; baja ~640 MB de GitHub releases la primera vez). Comparar con el guion: detecta un mp3 equivocado o frases cambiadas. `pausas.py voz_original.mp3 guion.txt` para pausas finas (los tiempos de pausas.py ya están a tempo 1.06). Sin JSON de ElevenLabs, poner en `bloques.json` el inicio y fin de cada frase a partir de las pausas.
3. **`bloques.json`**: `{"tempo":1.06,"bloques":[[["frase",ini,fin],...],...]}`. Cada bloque es una escena. El último `fin` debe ser menor que la duración del audio (si no, prep.py truena con IndexError).
4. **`prep.py <carpeta>`** produce `timeline.json` y `voz.f32`. Con `alineacion.json` usa tiempos exactos; si no, reparte por sílabas.
5. **`escena.html`**: esqueleto, reglas de ritmo, zona segura y tabla por tema en `kit/INDICE.md`. Placeholders `__THREE__`, `__KIT__`, `__MOD:nombre__`, `__DATA__`; define `window.renderAt(t)` y `window.listo=true`. Datos extra en `datos.json`. Anclar tiempos con `K.wt(bloque, palabra)`: `K.S(b, i)` es el trozo de subtítulo i, no la frase i.
6. **Muestras**: `render.py muestras <carpeta> 1.5 5 9 ...` genera `m/hoja.jpg` con el tiempo rotulado. Incluir transiciones. Después `python3 /home/claude/repo/comun/lectura.py /home/claude/kit <carpeta>` (tiempo de lectura de cada rótulo; en local `python ..\comun\lectura.py kit <carpeta>` desde el repo clonado). Revisión de coherencia (sección 0).
7. **`mezcla.py`** con `from sfx import Mezcla`: `m=Mezcla('.')`, `m.pad([...])`, `m.poner(...)`, `m.golpe(t, sonido)` (pico en `t`), `m.finalizar()` (−14 LUFS; imprime LUFS y pico real). `m.W(bloque, palabra, n)` da el tiempo de una palabra. Música: `comun/musica/fondo.py` (ver `kit/INDICE.md`); la voz unos 10 dB arriba de la música.
8. **Render**: `render.py paralelo <carpeta> 2` (o `cuadros`), luego `render.py codificar <carpeta> nombre_v1.mp4`. Reanudable con el mismo comando (sin cambiar `KIT_GL` a medias). Para corregir: borrar los `fr/f_XXXXX.jpg` del rango y `render.py tramo <carpeta> <ini> <fin>` (el fin es exclusivo: si se borró el cuadro N, el tramo debe pasar de N/30; `codificar` se detiene en el primer cuadro que falte). En la nube: Bash con `run_in_background` y `timeout` 7200000.
9. **Revisión final**: punto 0.5 (a y b).
10. **Miniatura (OBLIGATORIA en cada video, 12 nov 2026; tiene que ser LLAMATIVA, 15 nov 2026, del usuario: "las miniaturas las has estado haciendo pobres y no llamativas")**: todo video se entrega con su miniatura, en la misma entrega que el mp4. `mini.js` en la carpeta del video envuelve `renderAt` (llama al original en un tiempo vistoso, puede mover la cámara y volver a `composer.render()`, limpia `OV` y dibuja el texto) y `render.py miniatura <carpeta>` genera `miniatura.jpg` 1080×1920 sin subtítulos.
    - Una cifra o palabra gancho ENORME (180–240 px, peso 900, degradado de color, contorno oscuro grueso y resplandor), arriba del cuadrado central; debajo una frase corta de 70–80 px en blanco con una palabra en el color de acento.
    - Protagonista GRANDE (que llene buena parte del cuadro), con encuadre propio de miniatura (mover la cámara si hace falta), no un cuadro cualquiera del video.
    - Color saturado y contraste alto; un elemento de movimiento o luz (estela, flecha, destello) que guíe la vista al protagonista.
    - Nada de paneles de texto planos y chicos abajo (así eran las pobres: gasolinera, cinturón).
    - Sigue: protagonista y texto dentro del cuadrado central (y 420–1500); 2 a 7 palabras; solo lo que el guion o lo verificado respalda; sin rótulos del video encima. Revisarla en una muestra reducida antes de entregar. Portadas candidatas del propio video: `portadas.py <carpeta> t1 t2…` (ver `dato-puro/kit/portadas.md`).
11. **Al terminar**: guardar `claude/guion-<tema>-v1.md` con guion, datos verificados, recursos visuales, música usada (estilo y semilla) y la miniatura usada (tiempo, encuadre y texto). Si se creó algo reutilizable: agregarlo al módulo, a una demo, a `MODULOS.md` y a `INDICE.md`, y subirlo al repo.

## 3. Reglas del canal que afectan la animación
- Citas y datos en pantalla solo comprobados al 100 %, con etiqueta de fuente. Si la voz atribuye de más, se corrige en pantalla.
- No reproducir fotos reales con derechos, portadas, personajes ni logos: se recrean y se rotulan "recreación". No se dibuja a personas reales. Sin recomendaciones de libros.
- Variar estilo, transiciones, música y recursos entre videos y dentro de un video. Catálogo: buscar "Catálogo de estilos" en `definicion-canal.md`; estilos nuevos: galería externa en `kit/INDICE.md`.
- Cortes en 3D: no usar planos de recorte (clipping) con modelos hechos de varios segmentos: las caras internas parpadean. Hacer medio modelo con cara de corte explícita (ExtrudeGeometry de la sección en XY) y fondos de cavidad oscuros; para revelar, una "piel" frontal que se retira o un exterior que se vuelve transparente.
- Lecciones técnicas (bloom, cámara, partículas, Blender): `claude/lecciones-produccion.md`, solo bajo demanda.
