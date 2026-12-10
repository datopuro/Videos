# Guion: batería de taladro vs batería del coche (v1, FINAL)

Fecha: 8 dic 2026 · Dato Puro · ~140 palabras (~52 s) · Cierre: pregunta ("¿Cuándo revisaste tu batería?")

## Guion (voz)

Esta batería de taladro sí puede ayudar a que tu coche arranque.

La corriente va del voltaje más alto al más bajo. El taladro tiene de 18 a 20 voltios. La del coche, 12.

Esa diferencia empuja mucha corriente hacia la batería del coche. Una de 12 voltios empuja mucho menos.

Entonces, ¿por qué te ayuda otro coche con 12 voltios? Porque su batería está cargada y la tuya no. Y además es grande: puede entregar cientos de amperios.

El taladro es distinto. Mientras carga, su voltaje baja y el del coche sube. La corriente se frena sola.

Pero unos minutos bastan. El motor de arranque pide entre 200 y 600 amperios durante unos segundos, y eso lo entrega la batería del coche.

No lo copies: 18 voltios directos pueden dañar la computadora del coche.

¿Cuándo revisaste tu batería?

## Cifras en pantalla
- 18–20 V (taladro) vs 12 V (coche): Slashgear.
- 200–600 A durante unos segundos: Slashgear (cifra) + PowerStream (duración medida).
- Sugerencia visual: barras de voltaje "18–20 V vs 12 V" y "12 V vs 12 V" para mostrar que el empuje depende de la diferencia.

## Datos verificados (fuente leída)
- Batería de herramienta 18–20 V, coche 12 V; motor de arranque 200–600 A; 6–8 V extra pueden dañar ECU, sensores e infoentretenimiento; batería de litio puede hincharse, ventear o incendiarse; protecciones internas se saltan: Slashgear, "Here's Why You Shouldn't Jump A Car With A Power Tool Battery" (https://www.slashgear.com/1943534/do-not-jump-car-with-power-tool-battery-reasons-explained). Nota: Slashgear dice "milisegundos" para los 200–600 A; PowerStream mide segundos, se usó "unos segundos".
- Arranque medido: ~2.4 s, más de 650 A al inicio, ~3000 W: PowerStream, "Voltage sag during engine starting" (https://powerstream.com/voltage-sag-during-engine-starting.htm).
- El taladro recarga la batería del coche y se desconecta antes de arrancar; 5 celdas en serie ~18 V; celdas tipo 18650: The Autopian (https://theautopian.com/how-i-jump-started-my-car-using-a-power-drill-battery).
- Batería de 2.4 Ah arrancó motor de 1.6 L; con 1.2 Ah a medio cargar, un 6.9 L sería poco probable: Hackaday (https://hackaday.com/2018/08/16/jump-start-your-car-with-a-drill-battery).
- Voltaje del taladro cae bajo carga; llena ~20.5–21 V: Engineerfix (solo fragmento de búsqueda, la página no abrió; NO usado como cifra en voz).
- 5–10 min de espera y solo arrancó una vez: Instructables (caso individual, no usado en voz).
- Arrancador Ryobi 18 V ONE+ de 1600 A pico (producto con electrónica propia): ryobitools.ca (no usado en voz).

## Cálculo propio (no es de fuente; rotular "cálculo" si se muestra)
- Arranque: 3000 W × 2.4 s ≈ 7200 J ≈ 2 Wh (datos PowerStream).
- Taladro 5 Ah × 18 V = 90 Wh. (Quitado de la versión final.)

## Razonamiento propio sin fuente leída (cuidar)
- "La corriente va del voltaje más alto al más bajo" y "una de 12 V empuja mucho menos": ley de Ohm, no frase de fuente.
- "Su batería está cargada y la tuya no. Y además es grande: puede entregar cientos de amperios": razonamiento, sin fuente. (En el video, "cientos de amperios" se respaldó en pantalla con PowerStream: más de 650 A medidos al arrancar.)
- "Mientras carga, su voltaje baja y el del coche sube. La corriente se frena sola": apoyado en Hackaday/Engineerfix (sag), la conclusión es inferencia.
- NO afirmado: que una batería de 12 V pequeña "no puede". Ninguna fuente lo prueba; se dijo "empuja mucho menos".

## Frase más débil
"Y además es grande: puede entregar cientos de amperios." (cierta en general, sin fuente leída para este caso). Si falta tiempo, cortar "La corriente se frena sola".

## Descartado
- Comparación con power bank (sin fuente; otra idea, se deja para otro reel si se verifica).
- Cifras no verificadas del brief: 30–60 A y 500–1500 W del taladro; 50–80 Ah, 300–800 A, 4–8 kW del coche; convertidor ~14 V.
- battglobal.com: no apareció en búsquedas.
- "Un arrancador real es de 12 V": falso como regla (Ryobi 18 V).
- Párrafo "no es ella la que arranca el coche": eliminado a petición (lo sabe todo el mundo).

## Caption
Una batería de taladro puede ayudar a arrancar un coche, pero no es la que mueve el motor: recarga unos minutos la batería del coche y luego se desconecta.

Fuentes: Slashgear ("Here's Why You Shouldn't Jump A Car With A Power Tool Battery"), The Autopian ("How I Jump Started My Car Using A Power Drill Battery"), Hackaday ("Jump start your car with a drill battery"), PowerStream ("Voltage sag during engine starting").

No conectes una batería de taladro de 18 V directo al coche: puede dañar la ECU y los sensores, y la de litio puede sobrecalentarse o incendiarse.

## Producción (video v1, 8 dic 2026)
- Archivo: bateria_v1.mp4, 1080×1920, 49.3 s, voz Gemini (WAV, tempo 1.06). El audio coincide con el guion; Whisper escribió "vodios", pero la voz dice "voltios".
- Miniatura: el taladro conectado con cables a la batería del coche, "¿Batería de TALADRO para tu coche?" y "18 V vs 12 V".
- Estilo, distinto del video anterior (que fue 2D médico en papel): 3D de estudio diurno, cálido y claro, con sombras suaves.
  - Batería de coche y batería de taladro genéricas, sin marca: la del taladro es grafito con franja naranja y LEDs.
  - Cables rojo y negro con pinzas y partículas de corriente que corren por ellos.
  - Motor de arranque con piñón que gira, computadora del coche con aletas y multímetro.
  - Analogía de tanques de agua, rotulada "analogía: altura del agua = voltaje · flujo = corriente".
  - Subtítulos 'limpio' naranja. Transiciones diagonal, flash, barrido, cortina, fundido e iris.
- Tramos:
  - Gancho: taladro sobre la mesa de taller, conectado a la batería del coche, con "sí puede AYUDAR" y "recreación · no lo intentes".
  - Tanques: el del taladro es angosto y alto (18–20 V) y el del coche ancho (12 V), con fuente Slashgear. Flujo grande, y luego chico con "otra de 12 V".
  - Dos baterías de coche: "cargada" contra "la tuya: descargada". La donadora crece en "grande: cientos de amperios", con fuente PowerStream (más de 650 A medidos al arrancar).
  - Tanques otra vez: el del taladro baja, el del coche sube y "la corriente se frena sola", rotulado "ilustrativo".
  - Reloj de "unos minutos bastan" y "recarga un poco la del coche". Luego el taladro se desconecta y el motor de arranque toma "200–600 A · unos segundos", con fuente Slashgear (cifra) y PowerStream (duración).
  - Taladro conectado directo a la computadora: chispas, humo y viñeta roja con "⚠ NO LO COPIES", fuente Slashgear.
  - Multímetro "?.? V" con "¿Cuándo revisaste tu batería?".
- Audio: música fondo.py 'tension', semilla 52. Agua en los tanques, zumbido eléctrico, sonido del motor de arranque, golpe en "directos" y campana al final. Mezcla a −15.3 LUFS.
- Correcciones en la revisión:
  - La imagen salía quemada: se bajaron el bloom y las luces.
  - Las cámaras estaban muy cerca para el formato vertical y se alejaron.
  - Se quitaron las herramientas de la pared, que quedaban detrás del título.
  - Las etiquetas de los tanques se encimaban con los rótulos de arriba; ahora van a y = 560.
- Próximo video: no repetir el estudio 3D claro con mesa de taller, la analogía de tanques ni los subtítulos 'limpio'.
