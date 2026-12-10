# Cómo buscar y traer fotos reales (procedimiento probado en Helen Klaben, 8 dic 2026)

Regla del canal: cada reel lleva al menos 2 imágenes reales (lugares, objetos, mapas, documentos) combinadas con la caricatura. No hay fotos de personas con derechos: solo lo que cumpla la licencia de abajo. El chat de animación las busca, no el de guion.

## Qué se busca (no personas)
Lugar de la historia (hoy y de la época), objeto de época (avioneta, barco, coche), mapa, página de periódico de la época. Cada foto lleva en pantalla su pie con el año ("la carretera en 1943", "el lugar hoy") y el crédito. Una foto actual nunca se presenta como si fuera de la época de la historia.

## Licencias que entran (render.py rechaza el resto)
Dominio público, CC0 o "sin restricciones conocidas", copiado tal como lo dice la página. No entran CC BY ni CC BY-SA, ni prensa o agencias (AP, Getty, LIFE, periódicos), ni fotos de menores o de víctimas, ni logos. Una página de periódico: solo si la LOC (Chronicling America) dice "no known restrictions"; si la nota es de agencia, usar solo la tira del titular.

## Dónde, en este orden
1. Library of Congress (Free to Use y Chronicling America). Copiar la línea "Rights Advisory".
2. NARA (fotos del Ejército/USACE, Alaska Highway 1942–44).
3. NPS, USFWS, USGS, NASA (obras del gobierno de EE. UU.; si el crédito no es la agencia, no se usa).
4. Smithsonian Open Access (solo CC0), Flickr Commons.
5. Wikimedia Commons: solo etiquetas de dominio público o CC0; confirmar en la página de la institución original y poner esa URL en `fuentes.json`.
6. Mapas: CIA World Factbook (dominio público), USGS.

## Cómo descargar (el shell no tiene red)
- Capturar con el navegador en la nube: miniatura de Wikimedia a 1280 px (`.../thumb/.../1280px-<archivo>`) o el IIIF de la LOC. Guardar en `<escena>/fotos/` y recortar (para periódico, solo el titular).
- Cada foto: entrada en `<escena>/fotos/fuentes.json` con `url`, `licencia` (texto tal como lo dice la página) y `autor`/crédito.
- Si un reel queda con menos de 2 fotos que cumplan, no se fuerza una dudosa: avisar antes de renderizar con las opciones.

## Cómo se usan
Ver la fila "Tablero de evidencia" de INDICE.md: `C.cargarFotos`, `C.hayFoto`, `C.foto(…,{opcional:true})`, `C.fondoFoto` (foto de lugar como fondo con la caricatura encima), `C.realCaricatura`, `C.tablero`, `C.documento`, `C.etiqueta`, `C.rotuloReconstruccion`. Toda escena con foto opcional debe tener su versión 2D.

## Entregable
Al terminar, una tabla: Archivo | Tipo | Entra en (frase del guion) | URL | Licencia tal como la dice la página | Crédito.

## Caso real: Helen Klaben (8 fotos, todas dominio público o sin restricciones conocidas)
Carretera de Alaska c. 1943 (USACE) · bosque boreal Denali 2011 (NPS) · mapa CIA World Factbook 1982 · Piper Pacer FWS 1953 · campamento de Watson Lake 1943 (USACE) · estanque de castores Katmai 2015 (NPS) · titular del Sunday Star, 31 mar 1963 (LOC; solo la tira del titular) · Beaver L-20, años 50 (U.S. Army).
