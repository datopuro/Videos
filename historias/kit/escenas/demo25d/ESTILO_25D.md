# Guía de Estilo 2.5D — *Esa Es Otra Historia* (`demo25d`)

Documento maestro de dirección de arte, iluminación, cámara y prompts para el demo vertical **1080×1920 (9:16, 24 fps, 15 s)** construido sobre el motor de `historias/kit` sin modificar archivos del kit.

---

## 1. Estilo artístico

Fusión de **novela gráfica europea/francesa contemporánea** (*bande dessinée* / animación 2D francesa e ilustrativa) con **ilustración Mid-Century pintada** y **diseño de personajes estilizados y expresivos** (rasgos limpios y atractivos con sensibilidad editorial europea/asiática observada en las muestras de referencia de `ejemplos fotogramas`):

- **Acabado**: Ilustración 2D pintada a mano con textura orgánica de gouache/papel fino y pinceladas visibles en fondos; nada de vectores planos, nada de anime genérico, nada de 3D plástico ni fotorrealismo.
- **Trazos y contornos**: Líneas de tinta fina y orgánica en carbón cálido oscuro (`#1b161e`), con grosor ligeramente variable para separar planos y dar peso cinematográfico sin endurecer el rostro.
- **Sombras**: Sombras proyectadas marcadas tipo *cel-shading* pictórico combinadas con degradados atmosféricos suaves; los pliegues de la ropa y la arquitectura llevan volumen real.
- **Diseño de personaje (Valeria, protagonista)**:
  - Joven de ~22 años, facciones estilizadas y atractivas, ojos grandes expresivos color avellana oscuro, cejas definidas, piel cálida natural.
  - Cabello castaño oscuro lacio/suavemente ondulado hasta los hombros con flequillo ligero.
  - Vestuario consistente de alto contraste frente a noches frías (y **sin tonos verdes**, para garantizar un recorte chroma limpio): **gabardina corta ocre/mostaza cálida (`#d89a38`)** abierta sobre suéter crema (`#f0e6d2`), pantalón azul marino oscuro (`#232b3b`) y botines cuero café oscuro (`#462d20`).

---

## 2. Iluminación dramática y atmósfera

- **Clave tonal**: Penumbra cinematográfica de suspenso (*low-key* legible).
- **Contraste cálido / frío**:
  - Sombras y ambiente exterior: azul petróleo profundo, índigo pizarra y gris azulado (`#0e1826`, `#1b2d44`, `#2d435c`).
  - Focos de luz práctica (faroles de jardín, ventanas iluminadas, lámpara de pasillo): ámbar cálido y dorado suave (`#f0a444`, `#ffd480`).
- **Separación de planos**:
  - Sombra de contacto suave y elíptica bajo los pies de la protagonista para anclarla al piso.
  - Tinte ambiental y luz de contorno (*rim light*) sutil acorde a cada escenario.
  - Desenfoque selectivo de profundidad (*depth of field*): fondo ligeramente suavizado en planos cerrados y elemento de primer plano desenfocado al cruzar la cámara.
  - Viñeteado suave en los bordes verticales y partículas atmosféricas flotantes (polvo iluminado / bruma nocturna) + grano sutil de película.

---

## 3. Planos de cámara (15 s · cortes cada 2.5 a 3.0 s)

Formato vertical **1080×1920**, cámara continua con movimiento suave (*ease*) y paralaje real entre fondo, protagonista y primer plano:

| Toma | Tiempo | Escenario | Plano | Pose protagonista | Propósito narrativo |
|---|---|---|---|---|---|
| **1** | `0.0 – 2.7 s` | Jardín delantero | **PushIn** | Tranquila | Presenta la casa en penumbra y acerca la cámara lentamente hacia Valeria mientras la reja frontal se desplaza con paralaje. |
| **2** | `2.7 – 5.4 s` | Jardín delantero | **OTS** (sobre el hombro / encuadre lateral) | Alerta | Encuadre ladeado con la reja/hiedra oscura desenfocada en primer plano; Valeria nota algo extraño hacia la casa. |
| **3** | `5.4 – 8.1 s` | Jardín delantero | **LowAngle** (contrapicado) | Alerta → Asustada | Cámara baja inclinando ligeramente hacia arriba; la casa y el cielo nocturno se imponen sobre ella mientras cambia a alerta/tensión. |
| **4** | `8.1 – 10.8 s` | Pasillo / interior dramático | **POV** (subjetivo) | *(fuera de cuadro / transición)* | Cámara subjetiva con respiración sutil (*handheld*) avanzando a través del marco de puerta entreabierta hacia el pasillo iluminado en penumbra. |
| **5** | `10.8 – 13.0 s` | Pasillo / interior dramático | **PushIn** dramático | Asustada | Acercamiento tenso sobre Valeria dentro del pasillo; luz cálida de lámpara lateral y sombra profunda detrás, polvo suspendido. |
| **6** | `13.0 – 15.0 s` | Pasillo / interior dramático | **LowAngle** cerrado | Asustada | Contrapicado final con ligero temblor sutil de suspenso, marco en primer plano generando encuadre claustrofóbico y cierre con subtítulo gancho. |

---

## 4. Prompt maestro de estilo (reutilizable)

> **Master Style Block (adjuntar en cada generación de Nano Banana):**
> `Stylized 2D European graphic novel illustration, French 2D animated film aesthetic blended with Mid-Century painterly gouache art, clean refined dark warm-charcoal ink linework, expressive painterly cel shading with bold dramatic shadows, subtle organic paper grain texture, moody cinematic suspense atmosphere, rich warm amber practical lights contrasting against deep midnight steel-blue shadows, charming appealing stylized character proportions (not anime, not chibi, not photorealistic, not 3D render, not flat corporate vector).`

### Reglas técnicas para assets de recorte (chroma)
1. **Escenarios completos**: generar en relación vertical **9:16**, composición limpia dejando espacio respirable en el tercio inferior-central para colocar a la protagonista. Sin texto, sin marcas de agua, sin personajes.
2. **Elementos de primer plano** (reja de hierro forjado del jardín, marco de puerta interior) y **3 poses de la protagonista**: generar siempre sobre **fondo verde sólido uniforme (`#00FF00` flat solid chroma key green background, completely flat, no shadows on background, no green spill)**, evitando cualquier color verde en ropa, piel, cabello u objetos del propio asset para permitir un recorte limpio por código en Canvas 2D.
3. **Consistencia de personaje**: generar primero la pose base (*tranquila*) y usarla como **imagen de referencia** al generar las poses *alerta* y *asustada*, garantizando exactamente el mismo rostro, peinado, proporciones y vestuario.
