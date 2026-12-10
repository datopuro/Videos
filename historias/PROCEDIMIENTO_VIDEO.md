# Procedimiento: "toma la carpeta X y crea el video"

Cuando el usuario solo diga el nombre de una carpeta (por ejemplo "toma la carpeta mi_historia: audio y guion, crea el video"), sigue este procedimiento completo sin pedir más instrucciones. Si algo es ambiguo, toma la lectura más razonable, di cuál tomaste al inicio de tu reporte y sigue. Solo detente si hay un problema con el guion o el audio (ver paso 2) o una decisión irreversible.

## 0. Qué es cada carpeta
- Entrada (solo lectura, no modificar ni mover): `C:\videos\entrada\<nombre>\` con el audio (.wav o .mp3) y `guion.txt`. Si hay más archivos (otros audios, fotos, notas), léelos y úsalos solo si el nombre o el contenido dice claramente para qué sirven; si no, ignóralos y dilo.
- Salida: `C:\videos\salida\<nombre>\` (créala). Ahí van el mp4, la carpeta de trabajo, las hojas de revisión y `redes.md`.
- Repo: `C:\videos\repo`. Trabaja en una rama local nueva. Nunca hagas push ni toques `main`.
- Si la carpeta es de Dato Puro (videos de ~1 min de datos), sigue `dato-puro/LEEME.md`. Si es una historia del canal "Esa Es Otra Historia", sigue `historias/AGENTS.md`, `kit/INDICE.md` y `kit/COMO_ANIMAR.md`. En duda, pregunta cuál es solo si no se puede deducir del contenido.

## 1. Preparar
- Windows: usa `python` y trabaja dentro de `historias/kit` (o `dato-puro/kit`). Ver la sección Windows de `AGENTS.md`.
- Corre `revisa_nombres.py` (debe dar 0 repetidos).
- Lee `kit/INDICE.md`. Para objetos nuevos, `kit/UTILERIA.md`. Busca funciones con grep; no leas módulos enteros.

## 2. Verificar audio contra guion (antes de animar)
- `alinear.py` y luego `prep.py`. Ningún tiempo se teclea a mano: se usa `C.cuando('frase del guion')`.
- Si la coincidencia es menor a 85 %, detente y avísame con las diferencias. No animes.
- Si el audio dice algo que el guion no tiene (o al revés), dilo.

## 3. Verificar hechos
- Historias reales: solo hechos comprobables con dos fuentes y URL. Lo que viene del relato de la propia persona se dice "según ella/él". Si hay un dato dudoso del guion, avísame antes de animar.
- Dato Puro: cada cifra con su fuente. No cambies cifras del guion.
- Ficción o adaptación: se rotula.

## 4. Animar
- Todo 2D en canvas; no WebGL salvo que la escena de referencia del canal ya lo use.
- Personajes solo con `C.personaje3`; objetos solo de la utilería, declarados una vez con `C.historia`; fondos solo con `C.lugar`; subtítulos solo con `C.subtitulos`; destellos solo con `C.destello` (prohibido parpadear claro/oscuro cuadro por cuadro).
- Orden de cada cuadro: `L.dibujar` → objetos y personajes → `L.frente` → `L.luz` → subtítulos. De noche, fogatas y lámparas llevan "focos".
- Quien va dentro de un objeto (bote, coche, sillón) se dibuja con "dentro".
- Si falta un objeto: agrégalo a `mod/utileria.js` siguiendo UTILERIA.md y revísalo en el catálogo antes de usarlo.
- Fondos de lugares reales: usa fotos de dominio público o CC0 con crédito en pantalla y un `fuentes.json`. Nunca fotos de las personas de la historia ni de personas reales. Sin logos ni material con derechos.
- No repitas personajes, fondos ni recursos del video anterior salvo que sea serie (`guiones/INDICE.md` o `historia-<titulo>-v1.md` anterior).
- `escena.html` se escribe completo una vez; después, ediciones puntuales. Hojas de muestras de 6 a 8 cuadros; renderiza en segundo plano y espera una sola vez.

## 5. Partes y reels (solo historias con marcas [PARTE n INICIO/FIN])
- Genera el video completo y un reel por parte. Cada reel debe poder verse solo y durar menos de 3 min.
- El texto del video completo es continuo y no incluye entradas ni cierres de reel.
- Si la carpeta trae audio de [REEL n · ENTRADA] o [REEL n · CIERRE], úsalo. Si no lo trae, haz el reel solo con subtitulos de esas frases en pantalla y dilo en el reporte.

## 6. Revisión antes de entregar
- `revisa_auto.py` (todos los cuadros, en texto) y después UNA hoja a 1 fps.
- Lista de errores vistos: tercio inferior vacío o negro; fondo sin lo que dice la narración; primeros 3 s estáticos; personaje con los brazos colgando cuando sostiene algo; textos chicos o sobre zonas claras; recortes del objeto principal en los acercamientos; cámara que cambia de encuadre sin motivo.
- Si hay avisos SALTO, confirma que coinciden con cambios de escena y que ninguno es parpadeo claro/oscuro.

## 7. Codificar y entregar
- mp4 1080×1920. Con grano por cuadro: `-crf 23 -maxrate 12M -bufsize 24M` (hasta 1 min) o `-crf 24 -maxrate 8M -bufsize 16M` (más largos). Fondos planos: el `render.py codificar` normal.
- Miniatura obligatoria y llamativa. Historias: el título de portada menciona el hecho más fuerte sin revelar el desenlace.
- Textos para redes en `redes.md`: uno por red (Instagram, TikTok, YouTube Shorts con título y descripción por separado, Facebook con hashtags), todos con "Voz generada con IA.". Solo hechos del guion. Si `sonidos/CREDITOS.txt` exige crédito, va en la descripción.
- Actualiza el `.md` del guion (`guiones/<tema>.md` en Dato Puro, `historia-<titulo>-v1.md` en historias) con recursos usados, miniatura y datos con su fuente.

## 8. Reporte final (corto)
1. Qué lectura de la instrucción tomaste, si hubo ambigüedad.
2. Porcentaje de coincidencia audio-guion.
3. Archivos entregados con ruta y peso.
4. Problemas pendientes o decisiones que me tocan a mí.
5. Cuota gastada (porcentajes de `/model` o Models & Quota).
6. Lo nuevo reutilizable que dejaste en una rama local (sin push) y cómo exportarlo: `git format-patch main..<rama> -o C:\videos\parches\<nombre>`.
