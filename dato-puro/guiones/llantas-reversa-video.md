# Guion: En video, las llantas a veces retroceden (efecto de la rueda de carreta) — v1

Estado: video v1 entregado (3 dic 2026, rin_v1.mp4, 62.5 s, 1080×1920). Formato "así funciona"; cierre con llamada a compartir. Guion escrito por el usuario; datos verificados al producir.

## Guion (voz Gemini, tal como se grabó)
```
En video, las llantas a veces retroceden.
Tu cámara no graba movimiento continuo: toma fotos, unas 30 por segundo. Y el video es esa serie de fotos pegadas.
Si el rin gira despacio, entre foto y foto avanza poquito, y tu cerebro lo ve avanzar.
Pero si gira más rápido, cada rayo recorre casi la distancia hasta el siguiente. Como todos son iguales, tu cerebro empareja cada rayo con el que tiene más cerca. Si le faltó un poco para llegar, parece que se quedó atrás: la llanta va hacia atrás.
Y si en cada foto avanza justo un rayo, todas las fotos salen idénticas: la llanta parece quieta.
La velocidad exacta depende del tamaño de la llanta y del número de rayos. Con un rin de 5 rayos, una llanta de 60 centímetros y una cámara de 30 fotos por segundo, parece quieta a unos 41 kilómetros por hora.
La llanta va normal. Lo raro está en cómo la graba la cámara.
Mándaselo a quien dice que su video está mal.
```
Audio: coincide con el guion (Whisper oyó "ring/rind" por "rin" y "justo a un rayo"). Dura ~61 s de voz, un poco arriba de la meta de 60 s.

## Datos verificados y fuentes
- La cámara toma cuadros sueltos; si entre cuadros cada rayo cae donde estaba el anterior, la rueda parece quieta; si gira un poco menos que la separación entre rayos, parece ir hacia atrás; un poco más, hacia adelante pero más lento: https://en.wikipedia.org/wiki/Wagon-wheel_effect (leído).
- Cálculo (propio, mostrable): 5 rayos → 72° entre rayos → quieta si avanza 1/5 de vuelta por foto; 30 fotos/s × 1/5 = 6 vueltas/s; perímetro = π × 0.60 m ≈ 1.885 m; 6 × 1.885 = 11.3 m/s ≈ 40.7 km/h → "unos 41 km/h". También parece quieta al doble y al triple (≈81, ≈122 km/h).
- Ejemplo de reversa usado en pantalla: 64° por foto → al rayo le faltan 8° para llegar al lugar del siguiente → parece que retrocede 8° por foto.

## Ojo / matices
- "Unas 30 por segundo": es lo común en celulares, pero muchos graban a 60 fotos/s (entonces la velocidad se duplica, ≈81 km/h). No se dijo en pantalla.
- El efecto también puede verse a simple vista bajo luces que parpadean (lámparas en corriente alterna) y, con luz continua, existe una versión del ojo que aún se discute (Wikipedia). El video solo habla de cámaras: correcto.

## Frase más débil
"tu cerebro empareja cada rayo con el que tiene más cerca": simplificación razonable de la percepción de movimiento aparente; no es un dato medido.

## Producción del video (v1, 3 dic 2026)
- Estilo: 2D vectorial plano sobre azul marino oscuro con rejilla tenue (distinto al cuaderno del video del arranque). Rin de 5 rayos dibujado con degradados, llanta, disco y caliper rojo fijo; tira de película con fotos; acentos cian (movimiento real), amarillo y rojo (ilusión). Subtítulos `caja` con acento cian.
- El efecto se ve de verdad en el video: en las tomas "en vivo" el rin se dibuja girando 64° por cuadro a 30 fps (parece ir hacia atrás) y 72° por cuadro (parece quieto). Si alguna red convierte el video a otra frecuencia de cuadros, el efecto puede cambiar.
- Escenas: gancho con salpicadera azul, camino con estelas y flecha roja "¿al revés?" + "el coche va hacia adelante"; cámara con REC y tira de película ("≈30 fotos por segundo", "una cada 1/30 de segundo"); foto a foto en cámara lenta (+12° por foto, foto anterior punteada, ojo con "lo ves avanzar ✓"); más rápido (avanzó 64°, "de un rayo al siguiente: 72°", "todos iguales", arcos rojos de −8° "le faltaron 8°: parece que va atrás") y luego "así se ve en video"; cuatro fotos idénticas con "=" y rin quieto mientras el camino corre; cálculo con rayos numerados, "60 cm", velocímetro que sube a 41 km/h; "en la realidad" (rin desenfocado) contra "en el video" (rin quieto); celular con el rin al revés y avión de papel para "Mándaselo".
- Transiciones: diagonal, iris, cortina, bloques, diagonal, iris, fundido. Música: `fondo.py` misterio, semilla 61 (0.1). Efectos: rodado del camino en las tomas en vivo, clic de obturador en cada foto nueva, whooshes, bip en "41".
- Miniatura: rin grande bajo la salpicadera con flecha roja hacia atrás, "¿Por qué en video las llantas giran AL REVÉS?" y "el coche va hacia adelante".
- Revisión: muestras, lectura.py, revisa_auto (corregido un salto en 3.43 s: la tira de fotos ignoraba su transparencia y aparecía de golpe) y revisa1fps. Corregido también: rayos de la foto anterior casi invisibles (ahora punteados), textos encimados, escena de la cámara vacía 3 s, escena del cálculo vacía al inicio (título "¿a qué velocidad parece quieta?" y cotas desde "tamaño" y "número"), velocímetro que marcaba 0 antes de tiempo.
