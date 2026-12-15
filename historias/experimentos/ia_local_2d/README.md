# Experimentos 2D Locales y Blender Toon (Esa Es Otra Historia)

Pruebas de producción visual vertical (**1080×1920, 24 fps**) a **\$0 de costo extra**, ejecutadas localmente en una laptop **NVIDIA RTX 4060 (8 GB VRAM)** sin modificar los archivos núcleo de `historias/kit/`.

---

## 1. Pipeline 2D Plano Consistente (`Flat-2D + AnimateDiff + ControlNet OpenPose + IP-Adapter`)

Objetivo: mantener exactamente al **mismo personaje 2D plano** en todas las tomas y futuros reels, con biblioteca reutilizable de personajes, escenarios, utilería y poses.

### Personaje maestro reutilizable (`Valeria`)
Definido en [`biblioteca/personajes/valeria/ficha.json`](biblioteca/personajes/valeria/ficha.json) y fijado con **IP-Adapter SD 1.5** a partir de su retrato maestro:

<img src="biblioteca/personajes/valeria/referencia.png" width="280" alt="Retrato maestro de Valeria" />

### Demo completo de 15 segundos (6 tomas + subtítulos)
Generado a partir del guion JSON [`scripts/guion_demo_15s.json`](scripts/guion_demo_15s.json) con [`scripts/generar_reel_15s.py`](scripts/generar_reel_15s.py):

![Hoja de 6 tomas del demo de 15s](muestras/hoja_6_tomas_15s.jpg)

Primer plano verificado (Toma 5):

<img src="muestras/toma5_primer_plano.jpg" width="320" alt="Primer plano con subtítulo" />

### Prueba aislada de movimiento guiado por ControlNet OpenPose
![ControlNet OpenPose Flat-2D](muestras/controlnet_openpose_sheet.jpg)

---

## 2. Experimento paralelo: Blender 5.2 Headless + Mixamo con Shader 2D Toon

Script: [`scripts/blender_mixamo_toon.py`](scripts/blender_mixamo_toon.py) (renderiza EEVEE en terminal a ~0.75 s/cuadro con contorno entintado *inverted-hull* y sombreado cel en 3 bandas). Especialmente prometedor para tomas de acción o para **Dato Puro**:

| Caminata sigilosa (`Sneak Walk.fbx`) | Gesto de alcance (`Petting Animal.fbx`) |
|---|---|
| <img src="muestras/blender_toon_sigilo.jpg" width="280" /> | <img src="muestras/blender_toon_saludo.jpg" width="280" /> |

---

## 3. Estructura de la biblioteca reutilizable

```text
historias/experimentos/ia_local_2d/
├── biblioteca/
│   ├── personajes/valeria/
│   │   ├── ficha.json          # Identidad, modelo base y escala de IP-Adapter
│   │   └── referencia.png      # Retrato maestro para mantener consistencia
│   ├── utileria/
│   │   └── escenarios.json     # Recetas reutilizables de escenarios y utilería
│   └── poses/                  # 5 packs OpenPose reutilizables (preview_sheet.jpg)
│       ├── caminar_frente/
│       ├── giro_alerta/
│       ├── caminar_sigilo/
│       ├── alcance_carta/
│       └── primer_plano_asombro/
├── scripts/
│   ├── generar_ficha_personaje.py
│   ├── crear_biblioteca_poses.py
│   ├── generar_reel_15s.py
│   ├── guion_demo_15s.json
│   └── blender_mixamo_toon.py
└── muestras/                   # Hojas de contacto y fotogramas clave
```

---

## 4. Cómo reproducirlo en local (Windows + GPU NVIDIA 8 GB)

Los pesos de IA (~8 GB) y el entorno virtual **no** se suben a Git. Para levantar el entorno en `c:\videos\ia_local\`:

```powershell
python -m venv c:\videos\ia_local\venv
c:\videos\ia_local\venv\Scripts\python.exe -m pip install torch torchvision --index-url https://download.pytorch.org/whl/cu124
c:\videos\ia_local\venv\Scripts\python.exe -m pip install diffusers transformers accelerate safetensors peft huggingface_hub imageio imageio-ffmpeg opencv-python-headless
```

Modelos descargados automáticamente desde Hugging Face en la primera ejecución (`HF_HOME=c:\videos\ia_local\hf_cache`):
- Base 2D: `stablediffusionapi/flat-2d-animerge`
- Movimiento: `guoyww/animatediff-motion-adapter-v1-5-3`
- Control de pose: `lllyasviel/control_v11p_sd15_openpose`
- Consistencia de personaje: `h94/IP-Adapter` (`models/ip-adapter_sd15.safetensors`)
- VAE: `stabilityai/sd-vae-ft-mse`

---

## 5. Mediciones reales (RTX 4060 Laptop 8 GB) y pendientes

- **Resolución nativa:** `448×704` escalado limpio a `1080×1920` (16 cuadros por toma, 18 pasos `DPMSolver++` Karras).
- **Pico de VRAM:** `7.50 GB` (con `enable_model_cpu_offload()`, `decode_chunk_size=4` y `attention_slicing("max")`); temperatura sostenida de **47 °C**.
- **Tiempo actual:** ~4 min por toma de 16 cuadros (~24 min en caché para 6 tomas / 15 s).
- **Pendientes para la siguiente iteración:**
  1. **Velocidad (3× más rápido):** probar `AnimateDiff-Lightning` (4–8 pasos en lugar de 18).
  2. **Fondos más ricos y limpios:** separar o mejorar el fondo para evitar fondos abstractos/rojizos y dar mayor detalle de escenario.
  3. **Mayor fluidez de animación:** aumentar cuadros efectivos / interpolación de movimiento o combinar poses más dinámicas.
