# Índice del kit Dato Puro (v17): léelo en vez de MODULOS.md y RECETAS.md

> Equivalencias de rutas para quien no esté en el proyecto de Claude (Muse u otro agente): `claude/X.md` = `dato-puro/docs/X.md`; `kit/…` = esta carpeta; `project_search` = `grep -rn "palabra" dato-puro/`. Entrada general: `dato-puro/LEEME.md`.

MODULOS.md y RECETAS.md son de consulta: no se leen enteros. Si falta el detalle de una función, `grep -n` en el kit restaurado (`/home/claude/kit/mod/x.js`); para ver cómo se usa, abrir solo `kit/galeria/<módulo>/escena.html`. El kit vigente es el de este repo (`dato-puro/kit/`). Desde el 8 dic 2026 (PR #21), `mod/motor.js`, `galeria/motor/` y las 8 galerías de escenas completas (abajo) ya están en el repo. Desde el 9 dic 2026 (PR #22 y #23): `mod/ciudad3d.js` y las demos `galeria/freno-2d`, `galeria/freno-3d`, `galeria/ciudad-3d`. Herramientas compartidas con el canal de historias: `/home/claude/repo/comun/` (firmas completas en su `LEEME.md`, leerlo solo si se van a usar).

## Esqueleto de escena.html
```html
<script>__THREE__</script>
<script>__KIT__</script>
<script>__MOD:tinta__</script>
<script>
const D = __DATA__; K.datos(D);
const T0 = { gancho: K.S('01'), dato: K.wt('02', 'palabra'), cierre: K.S('05') };
const TR = K.transiciones([{ t: K.S('02'), tipo: 'barrido' }]);
const sub = K.subtitulos('limpio', '#ffd23f');
window.renderAt = t => { TR(OV, t); sub(t); };
window.listo = true;
</script>
```
- `__THREE__` solo con 3D. `__MOD:x__` una vez por módulo. Los tiempos salen de la voz (`K.wt`), nunca a mano. Ojo: `K.S(b, i)` es el inicio del trozo de subtítulo i, no de la frase i; para anclar a una frase usar `K.wt` con su primera palabra.
- Cortes y transiciones al inicio de una frase; resaltados en la palabra exacta, o 0 a 3 cuadros antes. Un cambio visual cada 2 a 4 s, con intervalos desiguales (a ritmo de metrónomo aburre); ninguna toma fija de más de 5 s. El dato clave queda quieto ≥1 s antes de cortar.
- La cámara casi nunca está quieta: en las pausas, un acercamiento lento (aunque apenas se note). Movimientos que arrancan rápido y frenan suave en 8 a 10 cuadros; sacudidas en impactos que cambian de signo cada cuadro y se apagan en ~7.
- Cuadro 0: ya con la imagen más fuerte y en movimiento; nunca aparecer desde negro ni con fundido de entrada.
- Gancho: lo que se ve, lo que dice la voz y el texto en pantalla apuntan a la misma idea (si tapas dos, el tercero sigue sugiriéndola).
- Zona segura: contenido entre y 480 y 1350, subtítulos en 1430 a 1530, nada importante arriba de 250 ni abajo de 1600, y nada importante en los 120 px de la derecha (botones de la app).
- Objetos a menos de ~2 m de la cámara se ven como manchas; un objeto cortado por la orilla debe reconocerse o no estar.
- En vertical el ancho visible es estrecho (con fov 34, media apertura horizontal ≈ 9.8°; a 8 m solo caben ~2.8 m): para seguir un objeto, apuntar la cámara al objeto mismo, no a un punto adelante, o queda en la orilla; para dos objetos, alejar la cámara o acercarlos entre sí.
- Toda transición entre bloques: si falta una, revisa_auto marca "SALTO".

## Dirección visual (9 dic 2026, investigación de 11 reels del usuario)
- **El mecanismo es la estrella, sin presentador.** Los reels de ciencia y mecánica que mejor funcionaron (motor 2T/4T, llave dinamométrica, radiador, dron, flash) no tienen avatar: la pieza se mueve todo el video y ese movimiento es la variedad. El enfoque con presentador grande (vidrio empañado v6) queda descartado como base.
- Tres estilos aprobados por el usuario. **Ilustración por franjas** (9 dic 2026, ref. reel de @science_in_8bit; demo `galeria/franjas-2d`): cielo cortado en 10–12 bandas de color sólido, paleta corta fija (turquesa, naranja, azul marino, un rojo de acento; amarillo solo en ventanas), siluetas de ciudad en capas con paralaje, agua o piso mojado que refleja las franjas con destellos, grano fino, títulos numerados "01 / 03" en sans gruesa con nota en serif cursiva y marco de cámara. No es pixel art (alta resolución, sin bloques): el pixel art sigue descartado. La cámara 2D (zoom logarítmico + paneo) debe revelar el dato, no adornar. Render ~0.1 s por cuadro. **2D tipo taller** (escenario oscuro con foco, metal con degradado y brillo, calor como resplandor, recuadro en corte; demo `galeria/freno-2d`) y **3D low-poly de mundo continuo** (`mod/ciudad3d.js`; demo `galeria/ciudad-3d`). Ambos ~0.5 s por cuadro en la nube: el costo del 3D está en modelar, no en el render.
- Recursos que se repiten en esos reels: contador en vivo como protagonista (y que pase el límite en rojo), karaoke arriba con la palabra actual en caja, etiquetas que aparecen pegadas a la pieza cuando la voz la nombra, código de color fijo (dos colores para dos casos), tarjeta final con el resumen ya dentro. No usar todos a la vez: 3 o 4 por video.
- Los números de un contador se calculan con el tiempo redondeado al cuadro (`Math.round(t * K.FPS) / K.FPS`) para que el desenfoque de movimiento no los duplique.

## Base (kit.js)
- 3D: `K.tres({bloom, pixel, fondo, fov, entorno, cerca})`, `K.estrellas`, `K.halo`, `K.nube`, `K.tierra`, `K.alambre`, `K.rejilla`. Cámara: `K.tomas([{t, obj, az, el, d, corte}])`, `K.orbita`, `K.proy`.
- 2D: `K.capa2D()`, `K.txt`, `K.parrafo`, `K.etiqueta`, `K.rotulo`, `K.vineta`, `K.grano`, `K.flash`.
- Curvas: `K.ease3`, `K.easeOut`, `K.easeBack` (se pasa y regresa), `K.resorte(u, rebotes, amort)`, `K.escalon(u, n)` (a saltos).
- Subtítulos: `K.subtitulos(estilo, acento)` con `limpio`, `caja`, `codigo`, `pixel`, `marcador`, `ocaso`.
- Voz: `K.S('03',1)`, `K.wt('03','palabra',n)` (n = número de aparición desde 0; usar el correcto si la palabra se repite en el bloque), `K.rms(t)`.

## Módulos (mod/)
- `tinta`: `TI = K.tinta()`; `TI.pieza`, `TI.suelo`, `TI.luz`; `DB = TI.dibujo(OV)` con `sello`, `nota`, `tarjeta`, `flecha`, `circulo`, `tachar`, `resaltar`, `etiqueta3D`. Con `K.tres({bloom:false, entorno:false, fov:30})`.
- `graficas`: `G = K.graf(OV, 'oscuro'|'papel')`; `deCada`, `contador`, `barras`, `linea`, `dona`, `medidor`, `versus`, `cita`, `fuente`, `linea_tiempo`, `icono`. Todo recibe `u` de 0 a 1.
- `mapa`: `M = K.mapa(OV, {region, x, y, w})`; `base`, `pais`, `punto`, `arco`. Sin estados de México.
- `transiciones`: `K.transiciones([...])`; fundido, flash, barrido, diagonal, cortina, iris, bloques, persiana, papel, `tinta` (mancha que crece desde `centro`), `puertas` (cierran al centro con rendija de luz; antes/después). `iris` y `tinta` quedan mejor con `centro` en un objeto real de la escena. Distinta a la del video anterior.
- `objetos`: `OB = K.objetos({pieza: TI.pieza})`; coche, casa, persona, arbol, refri, tele, mesa, pared, celular, foco, bateria, moneda, billete, contacto, clavija, cable.
- `paisaje`: `PA = K.paisaje({paleta})`; `poner`, `camSeguir`, `despeje`. Con `K.tres({bloom:[0.3,0.35,0.97]})`.
- `motor` (1 dic 2026; 3D; demo `galeria/motor`): motor de gasolina de un cilindro en corte, 4 tiempos con mecanismo correcto (levas a media vuelta del cigüeñal, válvulas con resortes, bujía, inyector, biela y cigüeñal con contrapeso) y moléculas de aire/gasolina/escape. `M = K.motorCorte({padre, semilla, turbo})`; en renderAt `r = M.upd(theta, aire0a1, t, {afRunner, boost, giro, vel})` (theta 0 = inicio de admisión, 2π = chispa, 4π = ciclo); `r.car` (tiempo 0–3), `r.power`, `r.top`; `M.mundoP('inyector'|'bujia'|'admision'|'escape'|'comp'|'turb'…)` para rótulos. `turbo:true` agrega compresor y turbina en el mismo eje. Primer uso: video del Pico de Orizaba. Es 3D: no sirve para el estilo 2D tipo taller.
- `ciudad3d` (9 dic 2026; 3D; demo `galeria/ciudad-3d`): mundo low-poly para videos de coches. `CI = K.ciudad3d({semilla, largo, cielo, colores})` arma calle (eje −z = adelante), banquetas, edificios con ventanas, árboles, niebla y sol con sombras; en renderAt `CI.sol(CO.g.position)`. `CO = K.coche3d({color, pinza, placa, calor, rayos})`: carrocería con pasos de rueda, cabina con vidrio, faros, calaveras, parrilla, defensas, espejos, rines con rayos, disco perforado y pinza. En renderAt: `CO.g.position.set(0.9, 0, -dist)`, `CO.rodar(dist)`, `CO.frenar(calor 0–1, pisado)` (discos al rojo, calaveras encendidas); `CO.ruedas[i].mundo()` (0 delantera derecha) para llevar la cámara a una rueda. Inclinación al frenar: `CO.g.rotation.x` ≈ −0.03 por menos de 1 s. Falta: puertas o cofre que se abren, interior, otros tipos de coche.
- `tren3d` (10 dic 2026; 3D; demo `galeria/arranque-empujado`): piezas en corte abierto hacia `+Z` y HUD técnico para tren motriz. `K.tren3d.engrane(rExt, rInt, dientes, grosor, mat)`, `K.tren3d.llanta(mats)`, `K.tren3d.carcasaCorte(radio, alto, mat, {tapas, vidrio})`, `K.tren3d.bombaAceite(mats)` (bomba hidráulica con conductos), `K.tren3d.badgeEstado(OV, mundoPos, nombre, gira, {ox, oy})` (HUD `GIRA`/`QUIETO`), `K.tren3d.avisoFinal(OV, lineas, a)` (recuadro final legible en celular).
- `vitrina` (25 nov 2026; 2D, sin THREE; demos `galeria/vitrina` y `galeria/vitrina2`): acabado de anuncio de producto. `K.resplandor(BG, t, [{t, c:[colores]}…])` (fondo negro con luz que cambia de color por parte del guion); `K.titular(OV, 'línea 1\nlínea 2', t, t0, {hasta, resalta:['palabra'], colorResalta})` (palabra por palabra, de borroso a nítido; máximo ~6 palabras); `P = K.dispositivo(tipo)` con tipo `celular`, `tableta`, `monitor`, `tele`, `reloj`, `tarjeta` o `placa` (papel, recibo, letrero) y `P.dibujar(OV, t, {x, y, escala, giro:-1…1, incl, colorBrillo, pantalla:(g, t, W, H) => {…}})` (giro 3D con perspectiva real, canto, reflejo y brillo). `K.ui` para la pantalla: `barra`, `titulo`, `fila`, `tarjeta`, `boton`, `mapa` (con ruta y punto), `aviso` (notificación), `senal`. Interfaces siempre genéricas e inventadas: nada de apps reales ni logos. Solo objetos planos (laptop abierta, cajas o aparatos con volumen: `objetos` o 3D). Render ~2 s por cuadro en la nube: usarlo en las tomas donde importa, no en todo el video. Subtítulos `caja` o `limpio` si el aparato queda debajo.
- `caricatura` (14 nov 2026): personajes 2D con cara del canal de historias (`caricatura.js` + `rig2.js` juntos), objeto global `C`. Antes del módulo: `<script>window.FORMATO={ancho:1080,alto:1920,fps:30}</script>`; luego `C.datos(D)` y `g = C.lienzo()` (lienzo de dibujo; `K.capa2D()` queda encima). `C.personaje2({id, cuerpo:{complexion:'delgado'|'medio'|'robusto', estatura}, piel, pelo:{estilo:'corto'|'largo'|'coleta'|'calvo'|'rizado'|'afro', color}, ropa:{arriba:{tipo:'playera'|'camisa'|'sudadera'|'saco'|'vestido', color}, abajo:{tipo:'pantalon'|'falda'|'short', color}, pies:{color}}, bigote:'#color', gorra:'#color', gorraVisera:'#color'})`. `.dibujar(g, {t, x, y (pies), escala, cara, mira:[x,y], pose:{cab, hombros, tor}, manoI, manoD})`; manos en unidades del personaje (mundo = x + mano·escala). Caras: `C.CARAS2` (neutral feliz tranquila miedo terror apretada sorpresa dolor triste dormida) o un objeto `{cej, cejY, ojoH, plato, boca, ab, rubor}`; `C.mezclarCara2(a,b,k)`. Luz: `C.iluminar(g, gg => p.dibujar(gg, …), {tinte, borde, off, bordeK})` (respeta la transformación de `g`). Solo de frente; manos sin dedos. Ejemplo: video gasolinera.
- `cuaderno` (25 nov 2026; 2D, sin THREE): estilo "cuaderno a mano" para videos de explicación ("así funciona"): hoja cuadriculada con margen, trazos de pluma que tiemblan a 8 cuadros/s, marcador, resaltador bajo letra manuscrita (Caveat 700 embebida, OFL) y post-it para fuentes. `cu = K.cuaderno(g, {colores, cuadro, margen, fps})`; en renderAt `cu.cuadro(t); cu.fondo(BG)`; `window.listo` con `K.cuadernoFuente.then(...)`. Funciones: `trazo`, `denso`, `circP`, `rectP`, `marcador`, `resalta`, `mano` (texto a mano con `res`altador), `nota`, `flecha`, `espiral`, `cara` (`verde` = mareado), `cuerpo`, `palomita`; colores en `cu.C`. Firmas en MODULOS.md. Al usuario le gustó para explicaciones, no para temas de sensación (en el video del mareo se sentía infantil).

## Galerías de escenas completas (repo, 8 dic 2026)
Escenas reales ya revisadas (`escena.html`, `timeline.json`, `mini.js`, `mezcla.py`, `miniatura.jpg`). Se copian a la carpeta del video y se adaptan; no se cargan como módulo. Probar: `render.py muestras galeria/<carpeta> 5 20`. Detalle en MODULOS.md.
- `orizaba-3d`: mundo low-poly con volcán, moléculas de aire, HUD de altitud/presión + motor en corte.
- `circuito-cuaderno`: 2D cuaderno con circuito de batería con resistencia interna y engranes que engranan.
- `aliasing-2d`: llanta muestreada por cuadro (efecto de rueda que gira al revés).
- `suspension-caster`: McPherson 3D con caster, vista superior girando sobre el eje inclinado, columna EPS.
- `rally-tierra`: pista de tierra al atardecer, coche de rally propio con dirección real, polvo, marcas, clips de derrape.
- `drift-noche`: pista nocturna con neón, drift en círculo, humo, coche fantasma, rayos X, pedalera, transferencia de peso.
- `infografia-medica`: figura humana 2D con corazón/ECG, vasos con glóbulos, nervio vago, desmayo y visión de túnel; iconos dibujados.
- `taller-baterias`: mesa de taller 3D, baterías genéricas, cables con partículas de corriente, tanques de agua (voltaje = altura), motor de arranque, computadora con chispas.
- `freno-2d` (9 dic): freno de disco 2D tipo taller frenando de 100 km/h, recuadro en corte con pastillas, contador de velocidad y metros con barra reacción + frenada, karaoke arriba. Base para el video de frenar.
- `freno-3d` (9 dic): la misma rueda en 3D (llanta con `LatheGeometry`, disco con `emissiveMap`, pinza con laca, cámara que gira).
- `franjas-2d` (9 dic): estilo de ilustración por franjas con el frenado de 100 km/h. Cámara siguiendo al coche que se aleja hasta revelar 0 → 98 m con tramos reacción/frenada; luego pantalla dividida seco (0.7 g) contra mojado (0.4 g) a ×2 con la marca "en seco paró aquí". Funciones dentro de la escena para copiar: `cielo` (franjas + sol con bandas), `capas` (ciudad con ventanas, paralaje), `calle` (postes cada 10 m, agua con reflejo), `coche` (lateral plano con faro y calaveras), `fisica(a)` (reacción 1.5 s + frenado), `capitulo`, `contador`, `marco`, `grano`. Las cifras del demo son ejemplo y van rotuladas.
- `ciudad-3d` (9 dic): `ciudad3d` en uso: el coche frena en la calle y la cámara baja hasta el disco al rojo.
- `arranque-empujado` (10 dic): `tren3d` en uso: corte 3D vertical (llantas, caja 2ª, clutch que se separa/acopla, volante de inercia, motor con pistón y chispa, bomba de aceite automática en `0 PSI`, HUD `GIRA`/`QUIETO` y recuadro final).
Lecciones: clearcoat alto quema las vistas desde arriba; alfa `(1 - u) ** k` con u > 1 da NaN y el bloom pinta bloques negros (usar `Math.max(0, 1 - u)`); no compartir material entre carrocería y llantas si se hace transparente. `render.py tramo` ya usa temporal con PID: dos tramos en paralelo ya no se pisan. Una llanta hecha con `TorusGeometry` se ve como dona: usar `LatheGeometry` con banda plana. Una carrocería de caja se come las llantas: perfil lateral extruido con pasos de rueda.

## Módulos comunes (repo `comun/mod/`, se cargan igual con `__MOD:nombre__`)
`kit/instalar.sh` ya los genera. Demo de iconos, datos, física y circuito: `comun/galeria/demo`. Firmas completas: `comun/LEEME.md`.
- `iconos`: 5 963 íconos Tabler. `K.ico(g, 'battery-charging', x, y, tam, {color, u, modo:'aparecer'|'trazar'})`; `'-f'` = relleno. Buscar: `python3 /home/claude/repo/comun/iconos.py buscar <palabra en inglés>`. Sustituye a dibujar íconos a mano.
- `datos`: D3 + `DG = K.d3graf(OV, tema)`: `DG.sankey` (a dónde se va la luz, el agua, el dinero), `DG.treemap` (partes de un total), `DG.burbujas`, `DG.area`, `DG.red` (dispositivos conectados, con íconos).
- `fisica`: matter-js precalculado. `F = K.fisica((M, mundo, en) => {…}, {dur})`, `F.dibujar(g, t)`; `F.choques` da los tiempos de impacto para los golpes de `mezcla.py`. Monedas que caen, cosas que se apilan o ruedan.
- `circuito`: esquema eléctrico que se simula de verdad (batería, resistencia, LED, foco, motor, capacitor, inductor, interruptor que cambia con `t`). Los puntos de corriente avanzan según la corriente calculada y los cables se colorean por voltaje; `mostrar:'i'|'v'` pone la lectura en vivo. Es el recurso propio del canal para temas eléctricos: si el video da valores reales, la simulación debe usar esos valores; si no, rotular "esquema simplificado".
- `look3d` (para escenas 3D, después de `K.tres`): `L = K.look3d({dof:true, color:'dia'|'dorado'|'neutro'|null})`; en `renderAt`: `L.enfoque(distancia_al_sujeto_m, px)` con 12–16 px en primeros planos, 10–12 en planos medios y 0 en tomas abiertas; `L.colorear('dia', 'dorado', t)` para cambiar la luz con la historia. No afecta la capa 2D ni los subtítulos. El color 'dia' aclara el papel del estilo tinta: decidir en una muestra si conviene.
- `efectos` + acabado de cine (25 nov 2026; demo `galeria/acabado`; detalle en `comun/LEEME.md`): `K.luzFuga(OV, K.W, K.H, u, {semilla})` (destello cálido en el corte más importante; corte en u = 0.5; uno o dos por video), `K.zoomParejo(a, b, u)` (acercamientos a velocidad pareja; usarlo en vez de `lerp` para escalas). Desenfoque de movimiento real: `window.DESENFOQUE = [{desde, hasta, muestras:8, obturador:0.5}]` solo en tramos rápidos (cuesta 8× en esos cuadros). Color final de todo el video: `"color": {"exposicion":0.05, "temperatura":0.25, "contraste":1.08, "saturacion":1.12, "vineta":0.45}` en `formato.json` (se aplica al codificar; no se ve en muestras). Variar temperatura y viñeta entre videos.

## Sonido y música
- `mezcla.py` con `sfx.py`: sonidos sintéticos (`boom`, `bip`, `whoosh`, `pad`, `arpegio`, `tecleo`…), `m.archivo(ruta, amp, recorte)` para un mp3/wav/ogg real y `m.golpe(t, sonido)` para que el pico caiga en `t`.
- Música original con orquesta real CC0: `comun/musica/fondo.py <carpeta>/musica.wav <dur> curioso|tension|calma|misterio <semilla>` (instalación en `comun/LEEME.md`) y `m.poner(0, m.archivo('musica.wav', 0.12), 'mus')`. Cambiar estilo o semilla respecto al video anterior. Música y efectos 5 a 10 dB debajo de la voz.
- Sonidos reales sin internet (19 nov 2026): `python3 /home/claude/repo/comun/sonidos.py buscar puerta madera` (español o inglés; `--tipo sfx|transicion|remate|musica`, `--libre` solo CC0) → `copiar <carpeta> id1 id2` → `m.archivo('sonidos/<id>.ogg', 0.4)`. 890 sonidos con licencia comprobada; 825 CC0. Si `sonidos/CREDITOS.txt` dice que alguno exige crédito, va en los textos para redes. Un sonido por contacto visible, no uno en cada corte. Las canciones de MacLeod suenan a canal genérico: para fondo, mejor `fondo.py`. Freesound (`sfx_buscar.py`) solo en la laptop.

## Qué usar según el tema
| Tema | Módulos | Cuidar |
|---|---|---|
| Mito o dato | objetos o paisaje, `DB.sello`, `G.versus`; con personaje que lo dice: `caricatura` | La condición del veredicto va junto al sello. |
| Dinero y consumo | tinta, objetos, `G.contador`, `G.barras`; reparto del gasto: `DG.sankey` o `DG.treemap`; recibo o tarjeta: `vitrina` (`placa`, `tarjeta`) | Toda cifra con `G.fuente`; "ejemplo" si es ejemplo. |
| Celular, apps, pantallas | `vitrina` (`celular`, `tableta`, `monitor`, `tele`, `reloj`), `K.titular`, `K.resplandor`; por dentro del aparato: 3D en corte | Interfaz inventada; nada de logos ni apps reales. |
| Proceso físico | 3D propio, `K.tomas`, `DB.etiqueta3D`, `K.nube`, `look3d`; caídas y choques: `fisica`; motor de gasolina por dentro: `motor` | Rótulo pegado a su pieza. |
| Coches y manejo | `ciudad3d` (coche en la calle, frenos, llantas); 2D tipo taller: galería `freno-2d`; distancias en la calle con cámara que revela: galería `franjas-2d`; galerías `rally-tierra`, `drift-noche`, `suspension-caster`, `taller-baterias` | Mecanismo y signos de fuerzas verificados con física real; comparar frenada con frenada o total con total. |
| Explicación paso a paso ("así funciona") | `cuaderno` (2D a mano) | No para temas de sensación o experiencia propia. |
| Electricidad y electrónica | `circuito` (+ objetos 3D del aparato real); analogía de agua: `taller-baterias` | Valores del circuito iguales a los del guion; "esquema simplificado" si no. |
| Comparación o ranking | `G.barras` con `destacar`, `K.ico`, `DG.burbujas` | Mismas unidades; orden igual al de la voz. |
| Lugares, historia, escala | mapa, `G.linea_tiempo`, `K.tierra`; viaje con altitud: terreno low-poly propio (galería `orizaba-3d`) | Coordenadas verificadas; citas solo con `G.cita`; "distancias no a escala" si se comprime. |
| Cuerpo y mente | `OB.persona`, `G.deCada`; personaje con cara: `caricatura`; anatomía y circulación: galería `infografia-medica` | Sin consejos médicos; hipótesis rotuladas. |
| Porcentaje | `G.deCada` | Nunca "%" suelto. |

Personajes: grandes (escala 1.6–2) y compuestos junto con el encuadre desde el principio; un "monito" chico acomodado al final no convence al usuario (video de suspensión).

Referencia de calidad que le gustó al usuario (25 nov 2026, reel "thepartinside" del micrófono MEMS): una pieza real en macro que se abre en corte hasta el mecanismo, una sola idea que baja de nivel en nivel, fórmula con su paper en pantalla y avisos honestos ("diseño típico, no esta pieza exacta", "aumentado, hueco no a escala"). Para temas de "lo que hay dentro de tu celular": 3D en corte con `look3d` + rótulos de fuente; avisos de escala con `G.fuente` o `DB.nota`.

## Estilo nuevo: galería externa (lemo-opuscar, 99 estilos hechos con código)
Solo cuando se quiera un estilo que no tenemos. Bajar únicamente ese estilo:
`git clone -q --depth 1 --filter=blob:none --sparse https://github.com/lemomo-ai/lemo-opuscar /tmp/lemo && git -C /tmp/lemo sparse-checkout set styles/<slug>`
Para Dato Puro: `circuit-board`, `oscilloscope-math`, `blueprint`, `security-xray`, `teardown`, `precise-mechanism`, `instruction-manual`, `microscope`, `thermal-camera`, `chalkboard`, `whiteboard`, `watercolor`, `risograph`, `halftone-dossier`, `data-physical`, `iso-infographic`, `map-explainer`, `transit-map`. Ver primero `poster.jpg` y `style.json`; leer `STYLE.md` solo si convence. El código de `demo/` es MIT (se adapta dando crédito); los `.md` son CC BY-NC: se leen para aprender, no se copian al repo. Sus demos son horizontales (1920×1080): rehacer la composición para vertical.

## Antes del render completo
1. `render.py muestras` incluyendo cada transición y cada rótulo.
2. `python3 /home/claude/repo/comun/lectura.py /home/claude/kit <carpeta>`: avisa qué texto desaparece antes de poderse leer (tarda segundos en 2D, minutos en 3D). Corregir los avisos de rótulos con información; los que solo repiten la voz se pueden aceptar.
3. Revisión de coherencia rótulo por rótulo (sección 0 del pipeline).
4. Comparar con el video anterior: si repite estilo, paleta, transiciones o música, cambiar.

## Después del render (opcional, texto, sin imágenes)
`python3 /home/claude/repo/comun/medir_movimiento.py video.mp4 carpeta` (una vez: `pip install --break-system-packages -q opencv-python-headless`): porcentaje de cuadros con la cámara en movimiento, cortes, brillo y saturación. Referencia medida en un canal de historias animadas exitoso: cámara en movimiento en 65–80 % de los cuadros. "Neutral" dio 14 % y 6 cortes (14 nov 2026); en escenas planas sin textura la herramienta puede no ver el movimiento.

## Después de publicar: retención
`python3 /home/claude/repo/comun/retencion.py` (ver `comun/LEEME.md`): lee la curva de retención de cada red y dice dónde se pierde la gente (1, 3 y 5 s, las tres mayores caídas con las palabras de la voz en ese momento) y compara contra la mediana del canal.
