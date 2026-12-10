> Copia del documento del proyecto de Claude (ver equivalencias de rutas en `dato-puro/LEEME.md`). `project_search` = `grep -n "palabra" dato-puro/docs/lecciones-produccion.md`.

# Lecciones de producción Dato Puro (consulta, 10 nov 2026)

NO leer entero. Buscar con `grep` la palabra clave del problema (bloom, cámara, partículas, Blender, parpadeo, rótulos…) y leer solo esa lección. Salen de `pipeline-produccion.md` v9, que conservaba aquí lo que rara vez aplica.

## Lecciones de render web y escena
- **Proyectar 3D a 2D**: llamar `cam.updateMatrixWorld()` y `obj.updateMatrixWorld()` antes de `vector.project(cam)`; si no, el rótulo usa la cámara del cuadro anterior y en muestras sueltas queda en otro lado. (`K.proy` ya actualiza la cámara.)
- **Partículas sobre un cable (tubo)**: el centro del punto queda dentro del tubo y el depth test lo tapa. Desplazarlas ~0.03 hacia la cámara; no apagar depthTest (se ven a través de los muebles).
- **Rótulos en rejillas (arroz, 31 oct 2026)**: poner el rótulo pegado a su objeto (encima o encima-dentro), nunca en el hueco entre dos filas.
- **Tamaño de partículas `K.nube` en 3D**: `size` va en unidades del mundo (se multiplica por ~3000/distancia). Valores de 0.01–0.06; un valor como 10 llena la pantalla de blanco con bloom.
- **Arroz/objetos blancos con bloom**: color ≤ 0xd9d1bf y fondo oscuro detrás; las partículas aditivas azules no se ven sobre blanco.
- **Render en paralelo en la nube**: con 2 procesos en 2 núcleos, Pale Blue Dot v2 (1761 cuadros, 3D con bloom) tardó 26 min, contra 18 min con un solo proceso (29 oct 2026). En "neutral" (9 nov 2026) el paralelo con 2 procesos dio ≈0.74 cuadros/s. No hay una medición limpia que compare ambos en la misma escena: medir con `render.py` (imprime s/cuadro) antes de decidir.
- **Rehacer un video con audio nuevo**: copiar la carpeta, rehacer `bloques.json` con las pausas nuevas y ajustar solo los tiempos de la escena (T.*) y los rótulos que dependan de frases cambiadas.
- **Estilo (Roadster, 28 oct 2026)**: el esquemático 2D de solo líneas le pareció plano y seco; prefiere objeto 3D protagonista con algo de 2D encima.
- **Coche 3D genérico**: ExtrudeGeometry del perfil lateral (1.56 m de profundidad, bevel 0.14/0.1, 6 segmentos) + mergeVertices + adelgazar z según altura (cabina) y extremos; vidrio = otra extrusión del contorno de ventanas con el mismo adelgazado; ruedas de toro + cilindro + rin metálico. Rayos X = pintura con opacidad baja + `K.alambre` cian. Partículas en coordenadas del modelo con `modelo.localToWorld`. (Para un coche sencillo ya hecho: `OB.coche`; para uno con pasos de rueda y llantas bien hechas: `K.coche3d` de `mod/ciudad3d.js`.)
- **Cámara vertical**: cámara en órbita alrededor del objetivo (distancia, ángulo, altura) y mirar un poco por encima del objeto (≈0.05–0.09·d) para que quede en la mitad baja y libre la parte alta para chips y textos. Un coche de 4.6 m necesita d ≈ 15–19 m. Comprobar que ningún mueble quede entre la cámara y el sujeto.
- **Piso**: con metalness o envMap alto refleja el RoomEnvironment y hace una mancha blanca/azul enorme con bloom. Usar roughness 0.95, metalness 0, envMapIntensity 0.05.
- **Emisivos**: luces del coche y materiales ámbar se queman con bloom; faros ≤ 0xaebccc, emisivo base bajo (≈0.12).
- **Audio equivocado**: llegó una vez el mp3 de otro guion. Transcribir siempre antes de animar.
- **Encuadre vertical**: ancho visible ≈ 0.3547·d con fov 35 (≈ 0.30·d con fov 30). Contenido entre y≈480 y 1350 px, subtítulos en 1430–1530.
- **Bloom y exposición**: color de material ≤ 0xb0b0b0, bloom ≈0.45 con umbral ≈0.9, envMapIntensity baja.
- **Partículas**: `1.0-smoothstep(0.0,0.5,r)`.
- **Texturas**: un CanvasTexture ya viene en sRGB. El alphaMap usa el canal verde.
- **Tiempos**: en `silabas` un año de 4 dígitos cuenta como 9 sílabas. `K.wt` devuelve la primera aparición salvo que se le pase `n`.
- **Procesos**: `pkill -f` puede matar su propio shell; matar por PID.
- **Diseños reales**: no copiar el diseño de un producto real (coche, logo); recrear algo genérico y rotular "ilustración · no es el diseño real". Color sí se puede igualar.
- **Estilo tinta (Buen Fin, 8 nov 2026)**: sin tone mapping y con luces bajas (ambiente 0.62, sol 0.6); con ACES y luces altas todo se quema. Los colores caricatura salen más oscuros que su hex. El contorno va en unidades locales: en objetos de centímetros hay que pasar `grosor` (lo hace `mod/objetos.js`) y `TI.areaSombra(1)`.
- **Paisaje (neutral, 9 nov 2026)**: los cerros y pinos tapaban el coche desde la cámara lateral; aplanar ese lado con `despeje`. Vidrio y pintura con metalness alto se queman con bloom: pintura mate, umbral de bloom 0.97.
- **Clavija y contacto (10 nov 2026)**: la clavija se alinea con UNA toma y entra hasta que el cuerpo toca la placa; ver `galeria/objetos`.
- **Curvas de revolución (foco, 10 nov 2026)**: en `LatheGeometry` los puntos van de abajo hacia arriba; al revés las normales quedan hacia adentro y el objeto se ve como un tazón negro.
- **Mapas (10 nov 2026)**: los polígonos que cruzan el meridiano 180 dibujan rayas horizontales de lado a lado; `hacer_mapa.js` ya los descarta. Sobre fondo claro, textos sin sombra.
- **Archivos en Windows**: abrir siempre con `encoding="utf-8"`.
- **Llantas y carrocerías (9 dic 2026)**: una llanta con `TorusGeometry` se ve como dona: usar `LatheGeometry` con banda plana de rodadura. Una carrocería de caja se come las llantas: usar el perfil lateral extruido con pasos de rueda y fondos oscuros dentro del paso (ver `ciudad3d.js`).
- **Contadores y desenfoque de movimiento (9 dic 2026)**: calcular los números con el tiempo redondeado al cuadro (`Math.round(t * K.FPS) / K.FPS`); si no, el promedio de subcuadros duplica cifras.
- **Alfa con NaN y bloom (8 dic 2026)**: `(1 - u) ** k` con u > 1 da NaN y el bloom pinta bloques negros; usar `Math.max(0, 1 - u)`.
- **Placeholders en comentarios (dic 2026)**: nunca escribir `__MOD:x__` o `__KIT__` literal dentro de un comentario de un módulo: `render.py` lo sustituye y rompe el código.

## Producción local y Blender (3 nov 2026)
- **Kit web con GPU**: `KIT_GL=gpu` (ANGLE/D3D11 en la RTX 4060) ≈ 0.10 s/cuadro contra 0.52 s de SwiftShader local (≈5×), escena de la plantilla. No es idéntico bit a bit (diferencia media 0.5 niveles; bordes duros de textura corridos 1 px), pero visualmente igual. Elegir un modo por video y no mezclarlo al reanudar.
- **Blender, tiempos** (`blender/toma_prueba.py`, 1080×1920, escena sencilla): EEVEE 0.86 s/cuadro (60 s ≈ 26 min); Cycles OptiX 48 muestras + denoiser 1.63 s (≈ 50 min); 96 muestras 2.44 s; 128 muestras 2.89 s. GPU a 44–48 °C. ffmpeg arma 90 cuadros en < 1 s.
- **EEVEE vs Cycles**: EEVEE se ve correcto pero plano (sin rebote de luz, el objeto parece pegado a la base). Cycles da reflejos reales y sombra de contacto suave. EEVEE para tomas de apoyo y órbitas largas; Cycles para tomas protagonistas cortas con superficies brillantes o metálicas.
- **Parpadeo del denoiser OptiX** (90 cuadros, con referencia de 1024 muestras): el brillo del bisel que cambia de forma entre cuadros es REAL, no parpadeo. El ruido real es grano en el reflejo sobre la base brillante: con 48 muestras los picos de residuo suben a 25–39 (referencia 15–21); con 96 bajan a 19–27. `blur_glossy 1.0` + `sample_clamp_indirect 2.0` no cambia ese reflejo y empeora la mancha (error contra la referencia 1.54 contra 0.92): no usarlo. Regla: 48 muestras para tomas mate o a distancia normal; 96 para reflejos protagonistas vistos de cerca. Método: medir contra 6–8 cuadros de referencia de 1024 muestras (`parpadeo.py`), no contra EEVEE.
- **Objetos apoyados**: no colocar a ojo. `apoyar(obj, z)` de `blender/prueba_gpu.py` mide el vértice más bajo ya evaluado (con bisel y rotación). Un objeto inclinado necesita apoyo (atril).
- **Blender 5 API**: `transform_apply()` aplica ubicación y rotación por defecto: pasar `location=False, rotation=False` cuando solo se quiere la escala. `SequenceEditor.strips` (ya no existe `sequences`); una colección vacía es falsa, no usar `a or b`. Las F-curves se leen con `action.layers[0].strips[0].channelbag(slot)` (helper `fcurvas` en `toma_prueba.py`). EEVEE es `BLENDER_EEVEE`. El aviso "HIPEW initialization failed" es de AMD y se ignora.
- **Desenfoque** en vertical: f/2.8 a 6 m casi no se nota; usar f/1.4 o acercar la cámara.
- **Cuadros y mp4**: cuadros dentro de la carpeta del video (`fr/`), nunca en OneDrive ni en carpetas temporales de la sesión. El mp4 siempre con ffmpeg (libx264 veryfast crf 18), no con el codificador de Blender, porque el final lleva `mezcla.wav`.
- **Pruebas de render**: borrar carpetas de cuadros de prueba al terminar (una prueba de 90 cuadros con varias variantes dejó ~460 MB).
