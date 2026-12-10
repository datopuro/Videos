# Cómo animar un video del canal (receta replicable por cualquier IA)

Esta guía explica cómo se hizo "Natascha Kampusch" (dic 2026), el video que el usuario aprobó como referencia. Se escribió para que Claude, Muse, Antigravity/Gemini o cualquier agente con terminal pueda repetir el mismo resultado sin adivinar. El ejemplo completo está en `escenas/natascha/` (escena, tiempos y script de reels) y los fotogramas de muestra en `historias/referencias/natascha/`.

Reglas del canal que no se negocian (vienen de las instrucciones del proyecto):
- Vertical 1080×1920 a 24 fps, todo en 2D (canvas), sin WebGL.
- Personajes solo con `C.personaje3`. Objetos solo de la utilería (`mod/utileria.js`), declarados una vez con `C.historia`. Fondos solo con `C.lugar`.
- Ningún tiempo se escribe a mano: todo sale de `C.cuando('frase del guion')`. Los subtítulos solo se ponen con `C.subtitulos`.
- No dibujar personas reales con sus rasgos. Los personajes son caricaturas genéricas.
- **Fotos reales de lugares sí se usan, y el usuario las quiere**: una foto de dominio público o CC0 de un lugar parecido como fondo, con la caricatura encima (como lo hizo Muse). No tiene que ser el lugar exacto: representa. Sin fotos de personas, logos ni agencias de prensa. Ver la sección 6. (El video de Natascha no las usó, y esa fue su única falla según el usuario.)
- Cada reel dura menos de 3 min (Instagram no recomienda reels más largos en cuentas chicas).
- Lo nuevo que se agregue al kit va en una rama con PR, y no se fusiona sin la confirmación del usuario.

## 1. Preparar (5 min)
```bash
git clone --depth 1 https://github.com/datopuro/Videos /home/claude/repo && ln -sfn /home/claude/repo/historias/kit /home/claude/kit
sh /home/claude/kit/instalar.sh          # dependencias (playwright, sherpa-onnx, ffmpeg)
mkdir -p /home/claude/video && cd /home/claude/video
cp /ruta/voz.mp3 voz.mp3
echo '{"ancho":1080,"alto":1920,"fps":24}' > formato.json
```
`bloques.json`: el guion partido en párrafos (un bloque por párrafo) y en frases dentro de cada bloque. En el ejemplo se generó con un script de 6 líneas (ver `escenas/natascha/bloques.json`).
```bash
python3 /home/claude/kit/alinear.py /home/claude/video   # debe dar >= 85 % de coincidencia; si no, avisar antes de animar
python3 /home/claude/kit/prep.py /home/claude/video      # escribe timeline.json, voz.f32 y la lista de bloques con sus segundos
```
La lista que imprime `prep.py` (bloque, segundos y frases) es el mapa para planear las tomas.

## 2. Leer del kit solo lo necesario
- `INDICE.md` completo (funciones, estados de actuación, lugares).
- `UTILERIA.md` completo, solo si hay que agregar objetos o lugares.
- El catálogo de lo que ya existe: `python3 kit/render.py muestras kit/escenas/catalogo_utileria 1.0`, y luego ver `m/m_0001.00.png`. También está en `referencias/natascha/catalogo_utileria.png`.
- No leer módulos enteros. Para saber cómo se usa algo, buscarlo con `grep -n "C.funcion = " mod/*.js`.

## 3. Lista de tomas (antes de escribir código)
Una toma por frase o idea, de **3 a 8 s**. Un mismo encuadre no debe durar más de 10 s: si dura más, alternar plano general y primer plano (en Natascha, la parte 2 se sintió lenta donde el sótano se repitió). Para cada toma se anota:
- la frase exacta que la abre (texto tal cual del guion);
- el lugar y la hora;
- quién sale, con qué cara y qué hace (estado de `C.actuar`);
- los objetos;
- la etiqueta o el titular de texto, si lleva.

Objetos que faltan: se agregan a la utilería antes de animar (sección 5).

## 4. escena.html: el esqueleto que se usó
Se escribe completo **una sola vez**; después solo se hacen ediciones puntuales. El archivo real está en `escenas/natascha/escena.html`; estas son sus partes:

```js
// módulos, en este orden
<script>__CARICATURA__</script><script>__MOD:utileria__</script><script>__MOD:fondos__</script>
<script>__MOD:actuar__</script><script>__MOD:evidencia__</script><script>__MOD:voz__</script><script>__MOD:efectos__</script>

const D = __DATA__; C.datos(D); const g = C.lienzo();
const H = C.historia({ personajes: {...recetas}, objetos: {...con tipo y color} });   // UNA vez
const P = id => H.per(id), O = id => H.obj(id), T = (f, o) => C.cuando(f, o);
const per = (id, o) => P(id).dibujar(g, o);
const act = (id, t, claves, o = {}) => C.actuar(t, claves, { per: P(id), dir: 1, revisar: false, ...o });
const L = { calle: C.lugar('calle', { hora: 'nublado', piso: 1250 }), ... };   // un lugar por combinación lugar+hora
const fondo  = (Lg, t, x = 0, o = {}) => Lg.dibujar(g, { t, x, ...o });
const cerrar = (Lg, t, x = 0, o = {}) => { Lg.frente(g, { t, x }); Lg.luz(g, { t, x, ...o }); };

const SHOTS = []; const S = (frase, fn) => SHOTS.push({ fr: frase, fn });
S('Pero algo no cuadraba.', (t, u) => {          // u = avance 0..1 dentro de la toma (para zoom o paneo lento)
  fondo(L.calle, t, 1500);
  O('van').dibujar(g, { t, x: 560, y: PISO + 60, escala: 1.25 + u * 0.08 });
  cerrar(L.calle, t, 1500);
  C.titular(g, t, T('Pero algo no cuadraba.') + 0.2, 'ALGO NO CUADRABA', { y: 230, tam: 92 });
});
// ... una S(...) por toma ...
for (const s of SHOTS) s.t = (primera toma ? 0 : C.cuando(s.fr) - 0.12);   // el corte entra 0.12 s antes de la palabra
SHOTS.sort((a, b) => a.t - b.t); SHOTS.forEach((s, i) => s.fin = SHOTS[i + 1]?.t ?? s.t + 6);
window.renderAt = t => { g.limpiar(); /* toma activa */ s.fn(t, u); C.subtitulos(g, t); };   // los subtítulos siempre al final
```
Trampa de `C.cuando`: busca la **primera** vez que aparece la frase. Si la frase se repite en el guion ("Tres mil noventa y seis días"), usar una frase más larga y única, o `{ vez: 2 }`.

### Medidas que funcionaron en vertical (copiar tal cual)
| Plano | Pies del personaje (y) | escala | Uso |
|---|---|---|---|
| General de 1–2 personajes | `PISO + 40` (PISO = 1250) | 2.2 | acciones, diálogos (`giro` 0.45 y −0.45, uno frente al otro) |
| Medio | `PISO + 300` a `+480` | 2.6–2.9 | reacción, objeto cerca |
| Primer plano (la cara llena el cuadro) | `PISO + 620` a `+700` | 3.4–3.7 | emoción fuerte; se le suma `u * 0.12` a la escala para un acercamiento lento |
| Lugar | personaje 1.4 o casa entera | — | "nadie sabía dónde estaba" |
- Las etiquetas (`C.etiqueta`) van arriba, en `x: 60, y: 180`; una segunda etiqueta, en `y: 290`. Los titulares (`C.titular`), en `y: 230–260`.
- Los subtítulos ocupan más o menos y 1330–1470: ahí no va nada importante (ni caras ni textos).
- `C.rotuloReconstruccion(g, { y: 1800 })` va en las escenas que reconstruyen un hecho real (el rapto, el sótano en corte).
- `L.sotano` se dibuja con `luz` de 0 a 1 tanto en `dibujar` como en `luz`: así "él controlaba la luz" se ve como una rampa (nunca parpadeo cuadro por cuadro).

### Movimiento (lo que da vida)
- De pie con intención: `...act('nina', t, [[0, 'parado'], [T('frase'), 'senalar']])`. Los estados están en INDICE.md (parado, triste, encogido, pensar, senas, buscar, brazosArriba, agachado, cargar…). Los gestos, con la hora de una frase: `{ gestos: [[T('frase'), 'negar']] }`.
- Caminar: `pose: C.caminar(t, { dir: 1, ritmo: 1.6 })` y mover `x` con el tiempo, o mover el fondo (`x` del lugar = paneo con paralaje).
- Correr: `C.caminar(t, { dir: 1, ritmo: 3.4, amp: 42 })`, cara `esfuerzo` y el fondo desplazándose a unos 600 px/s.
- Saltar una cerca: `y = piso − salto * 280`, donde `salto = cos(d * π/2)` cuando la cerca está a menos de 300 px del personaje, y `sombra: false` mientras está en el aire.
- Mano en un objeto colocado a mano: `manoI = [(xObjeto − xPer) / escala, (yObjeto − yPer) / escala]` en coordenadas del personaje (no debe pasar de ~124 o el brazo no alcanza). Así se puso la mano de Natascha en la manguera de la aspiradora.
- Objeto en la mano de quien está en pose `pensar` (el celular en la oreja): la mano derecha queda en `[12, −246]`; el objeto se dibuja en `x + 12 * escala` (sin espejo), `y − 246 * escala`, y luego se baja el objeto lo que mide su agarre (`agarre * escala`). Hay que revisarlo en una hoja de muestras: la primera vez quedó en el ojo.
- Abrazo: los brazos abiertos se hacen con `manoI/manoD` interpolados (`lerp`), mientras la otra persona camina hasta quedar a ~180 px.
- Una "visión" (ella a los 18 años junto a ella de niña): `g.globalAlpha = 0.85` más un resplandor `screen` cálido encima.
- Violencia: no se muestra. Se cuenta con el antes o el después (encogida, una cara de cerca en penumbra). Un golpe que da la víctima sí se puede mostrar sin detalle.
- Objetos que aparecen en una enumeración ("una cama, libros, una radio y una tele"): escala `C.rebote(cl((t − T('libros,')) / 0.4))`.

### Personajes (recetas usadas; para el próximo video cambiarlas)
Niña de 10 años: `{ cuerpo: { complexion: 'delgada', edad: 'nino' }, pelo: { estilo: 'largo' }, ropa: { arriba: { tipo: 'chamarra' }, abajo: { tipo: 'pantalon' } } }`. La misma persona adulta: la misma piel y el mismo pelo, otra ropa, sin `edad`. Un personaje de la misma familia no se vuelve a declarar con colores nuevos.
- `flequillo` se ve como corte de hongo (de niño): para niñas usar `largo`, `coleta` o `trenza`.
- Antagonista: genérico (pelo corto, ropa oscura), sin nombre en la Parte 1 y sin parecido con la persona real.

## 5. Agregar utilería o lugares (como se hizo con furgoneta, casa_garaje, armario, aspiradora, sotano, jardin…)
Seguir `UTILERIA.md` al pie de la letra:
1. Elegir de 3 a 6 piezas que hagan reconocible el objeto (furgoneta: caja alta, cabina con parabrisas inclinado, puerta corrediza, 2 ruedas, defensa).
2. Usar la plantilla `TIPOS.nombre = o => ({ ancho, anclas, interior, atras(g, e), frente(g, e) })`, armada solo con `forma`, `rr`, `poli`, `elip`, `raya`, `masa`, `tono` y `frio`.
3. Medidas en unidades del personaje: una persona mide ~374 de alto.
4. Si se mueve, se le da una opción de 0 a 1: `abierta`, `corte`, `corrido`, `encendida`, `suena`, `habla`.
5. Lo que puede ir dentro: definir `anclas` (los pies del ocupante) e `interior` (el recorte).
6. Probar en el catálogo (`C.probarUtileria` falla si algo queda mal), y los lugares en `demo_fondos` (`C.probarLugares`).
7. Anotarlo en UTILERIA.md e INDICE.md y abrir un PR.

## 6. Fotos reales de fondo (lo que pidió el usuario)
- Buscar fotos de lugares parecidos (una calle de Viena, una estación, un jardín de suburbio, un sótano) en Wikimedia Commons, NPS/USGS, la Library of Congress, Unsplash o Pexels. Las licencias de Unsplash y Pexels no son CC0: confirmar que `render.py` las acepte o usar solo dominio público o CC0.
- Guardarlas en `<video>/fotos/` con `fuentes.json` (`{"calle": {"url": "...", "licencia": "dominio público"}}`); sin URL ni licencia permitida, `render.py` no renderiza.
- En la escena: `C.cargarFotos(__FOTOS__).then(f => { F = f; window.listo = true; })` y, en la toma, `if (!C.fondoFoto(g, t, t0, F.calle, { credito: 'Wikimedia Commons (dominio público)' })) fondo(L.calle, t)`. La caricatura va encima, y `C.rotuloReconstruccion` también.
- Al menos 2 fotos por reel, con su crédito en pantalla. Si la foto es de otra época o de otro lugar, el pie lo dice ("foto de referencia"). Nunca fotos de las personas de la historia.

## 7. Revisar antes del render completo
- Hojas de muestras de 6 a 8 tiempos: `python3 kit/render.py muestras <carpeta> 1 9 14 22 34 47 63 72`, y abrir `m/hoja.jpg`. Revisar todas las tomas en 5 o 6 hojas.
- Errores que ya pasaron y que se ven en las hojas: la furgoneta del gancho fuera de cuadro, una etiqueta encima del personaje, el celular encima del ojo, un personaje con pelo de niño, el sótano demasiado oscuro (usar la hora `nublado` y no `noche`).

## 8. Render, armado y revisión
```bash
cd /home/claude && ffmpeg -y -i video/voz.mp3 -af apad=pad_dur=2 -ar 44100 -ac 1 video/mezcla.wav
KIT_FORZAR=1 nohup python3 kit/render.py paralelo video 2 > video/render.log 2>&1 &   # ~15 min para 6 min de video con 2 CPU; esperar UNA vez
python3 kit/render.py codificar video master.mp4         # OJO: el nombre de salida es relativo a la carpeta del video
python3 kit/escenas/natascha/armar.py armar <video> <carpeta_overlays> <salida>   # adaptar las frases de corte de "seg"
python3 kit/revisa_auto.py video/master.mp4              # los "SALTO" que caen en cortes de toma son normales
python3 kit/revisa.py video/master.mp4 video/rev 1       # y una sola hoja a 1 fps
```
`armar.py` corta por frases del guion (nunca por segundos tecleados):
- deja la palabra con 0.04 s de margen al inicio y termina 0.14 s antes de la siguiente palabra;
- pega encima los PNG de "PARTE n DE N" (arriba a la derecha) y "HISTORIA REAL · RECONSTRUCCIÓN ANIMADA" (los primeros 3 s);
- cuando falta un cierre grabado, lo resuelve con una imagen fija del último cuadro más el audio de un "sígueme" grabado en otra parte del mp3.

## 9. Portadas
Son escenas aparte (`portada/escena.html`, copia de la escena con otro `renderAt`):
- el personaje en primer plano con cara de miedo o de decisión;
- el objeto clave detrás;
- un borde rojo (degradado radial);
- una franja roja con el dato fuerte ("SECUESTRADA");
- un título amarillo con contorno negro de 2 a 4 palabras y "PARTE n".

La portada del video completo es 16:9: se recorta un cuadro de 1080×608, se escala a 1280×720 y el texto se pone con PIL (Poppins ExtraBold, de `kit/fuentes`). Ninguna portada ni título revela el desenlace (reel 3: "¿ESCAPARÁ?").
