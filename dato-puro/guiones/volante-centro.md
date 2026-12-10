# Guion: por qué el volante regresa solo al centro (v1, final)

Tema: ¿Por qué el volante regresa solo al centro después de una curva?
Gancho: "¿Quién endereza el volante por ti?"
Seguridad: el guion no sugiere soltar el volante ni manejar sin manos.
Fecha de aprobación: 4 dic 2026 (usuario: "Okey… guardalo").

## Guion (voz)

¿Quién endereza el volante por ti?

Sales de una curva y el volante vuelve solo al centro. No es magia: es geometría.

El eje de giro de tu llanta está inclinado hacia atrás. Así, el punto donde la llanta toca el piso queda detrás del eje, como las ruedas de un carrito de súper.

Al avanzar, esa llanta se va arrastrando detrás del eje, y eso la empuja a alinearse con la marcha.

Además, la llanta se deforma al girar. La fuerza del piso actúa un poco atrás del centro de la zona que toca el piso, y gira la llanta de vuelta hacia donde avanzas.

Y en un coche con dirección eléctrica, el motor puede ayudar a volver al centro.

Si no regresa solo o se jala: revisa la alineación.

(~120 palabras, ~45 s)

## Rótulos sugeridos
- "analogía" junto al carrito de súper.
- En la línea de dirección eléctrica: "dirección eléctrica: modelo de un sistema".

## Datos verificados (fuentes leídas)
- Caster: el eje de giro tiene una inclinación desde la vertical; la rueda se alinea con la dirección de marcha. [Wikipedia, Caster angle](https://en.wikipedia.org/wiki/Caster_angle) (leída).
- Posición del punto de contacto: el eje toca el piso ligeramente adelante del centro de la zona de contacto, así que la llanta queda detrás. [EPFL, Caster angle](https://graphsearch.epfl.ch/en/concept/1130001) (concepto, leído en snippet).
- Par autoalineante: la distribución desigual de la fuerza lateral en la zona de contacto gira la llanta hacia la dirección del deslizamiento. [Wikipedia, Pneumatic trail](https://en.wikipedia.org/wiki/Pneumatic_trail) (leída).
- Dirección eléctrica: la fricción de las piezas del motor reduce el regreso pasivo; el motor puede aplicar un par de regreso. [PMC, Du et al. 2018](https://pmc.ncbi.nlm.nih.gov/articles/PMC5877371) (leída; es un modelo de un sistema).
- Señales de alineación (volante no centrado, jalón, desgaste irregular): [Cars.com](https://www.cars.com/articles/when-should-you-get-a-wheel-alignment-1420681259841) (leída). Dice que el caster es "en gran parte" lo que hace volver el volante al centro.

## ⚠️ Cuidado
- Causa principal del regreso: Cars.com dice que es sobre todo el caster; Wikipedia no nombra una causa principal. Por eso la voz dice "geometría" y no "solo el caster".
- "A más velocidad, más notorio": quitado. Un paper dice que el par autoalineante crece con la velocidad; Wikipedia no lo trata y otra patente dice que es menor a baja velocidad.
- "Paso libre si la llanta toca justo debajo del pivote": quitado; no lo leí en fuente.
- Presión de llantas: no está en la regla práctica. No leí completa una fuente que la ponga como primer paso.
- "Compensa un jalón leve" (versión de la usuaria): no está en las fuentes leídas; quitado.

## Frase más débil
"Y en un coche con dirección eléctrica, el motor puede ayudar a volver al centro." Es verdad para ese sistema, pero la fuente describe un modelo, no coches en general.

## Video producido (v1, 4 dic 2026) — volante_v1.mp4, 46.6 s, voz Gemini (WAV del usuario)
- Audio: coincide con el guion (Whisper oyó "Nos machia" por "No es magia" y "regresas"; la voz dice bien).
- Estilo: 3D de estudio sobre fondo claro cálido (#e9e4db), piezas metálicas y llanta negra, acentos naranja (#ff6a2b) y verde azulado; subtítulos `marcador`. Distinto al 2D plano azul marino del video anterior (llantas al revés).
- Escenas: coche azul visto desde arriba saliendo de una curva con las llantas delanteras que se enderezan y un volante en recuadro que vuelve al centro; "No es magia: es geometría"; vista lateral de rueda + amortiguador McPherson con resorte, eje de giro naranja punteado inclinado hacia atrás contra una vertical gris, arco del ángulo ("ángulo exagerado para que se vea": 18°), punto amarillo donde el eje toca el piso y punto naranja donde toca la llanta, flecha "detrás"; paneo a una rueda de carrito de súper con su eje vertical y contacto detrás ("analogía"); vista desde arriba con piso cuadriculado que corre, la llanta girada sobre el eje inclinado (giro real alrededor del eje), fuerza del piso en el contacto (hacia el lado correcto: momento que reduce el ángulo) y flecha curva de regreso, "se alinea con la marcha ✓"; huella de la llanta en tarjeta: tacos desplazados cada vez más hacia atrás, fuerzas laterales que crecen hacia atrás y caen al final, "centro" y "aquí actúa (un poco atrás)", y luego se endereza; columna de dirección con volante, motor eléctrico con caja de engranes y cremallera, el volante regresa al centro con flecha ("dirección eléctrica · lo que hace depende del sistema"); coche final con tarjeta "¿no regresa solo? ¿se jala hacia un lado? → revisa la alineación" y fuentes Cars.com · Wikipedia.
- Transiciones: barrido, persiana, puertas, tinta, flash. Música: `fondo.py` curioso, semilla 17 (0.1). Efectos: rodado suave, clics en los puntos del eje y del contacto, zumbido del motor eléctrico al regresar el volante, bip en "revisa", whooshes.
- Miniatura: vista lateral de la suspensión con el eje naranja inclinado contra la vertical, puntos de eje y contacto, volante en recuadro y "¿Quién endereza tu volante?".
- Correcciones durante la revisión: rayos del rin girados al revés (orientación), cámaras demasiado cercanas (carretera, columna, coche final), línea punteada del eje invisible (se hizo con cilindros), amortiguador que tapaba la vista desde arriba (se oculta ahí), fuerza del piso dibujada al lado equivocado y flecha de giro al revés (corregidas con el cálculo del momento), rótulos flotando durante el paneo al carrito, tiempos de lectura de varios rótulos.
