import gc
import json
import os
import subprocess
import time

os.environ["HF_HOME"] = r"c:\videos\ia_local\hf_cache"
os.environ["HF_HUB_DISABLE_SYMLINKS_WARNING"] = "1"

import torch
from diffusers import (
    AnimateDiffControlNetPipeline,
    ControlNetModel,
    MotionAdapter,
    DPMSolverMultistepScheduler,
    AutoencoderKL,
)
from PIL import Image, ImageDraw, ImageFont

GUION_PATH = r"c:\videos\ia_local\guion_demo_15s.json"
BIBLIO = r"c:\videos\ia_local\biblioteca"
OUT_DIR = r"C:\Users\krisn\.gemini\antigravity\brain\bd0da9a5-fabe-427f-ba0b-483176b2c521\scratch\demo_historia_15s"
os.makedirs(OUT_DIR, exist_ok=True)

with open(GUION_PATH, "r", encoding="utf-8") as f:
    guion = json.load(f)

p_id = guion["personaje"]
with open(os.path.join(BIBLIO, "personajes", p_id, "ficha.json"), "r", encoding="utf-8") as f:
    ficha = json.load(f)
with open(os.path.join(BIBLIO, "utileria", "escenarios.json"), "r", encoding="utf-8") as f:
    util = json.load(f)

ref_img = Image.open(ficha["referencia_img"]).convert("RGB")
W, H = guion["resolucion"]
N_FRAMES = guion["num_frames_por_toma"]
STEPS = guion["steps"]
CFG = guion["guidance_scale"]
IP_SCALE = guion["ip_adapter_scale"]
CN_SCALE = guion["controlnet_scale"]

print("=== Cargando motor Flat-2D + AnimateDiff + ControlNet + IP-Adapter ===")
controlnet = ControlNetModel.from_pretrained(
    "lllyasviel/control_v11p_sd15_openpose", torch_dtype=torch.float16, local_files_only=True
)
adapter = MotionAdapter.from_pretrained(
    "guoyww/animatediff-motion-adapter-v1-5-3", torch_dtype=torch.float16, local_files_only=True
)
vae = AutoencoderKL.from_pretrained(
    "stabilityai/sd-vae-ft-mse", torch_dtype=torch.float16, local_files_only=True
)

pipe = AnimateDiffControlNetPipeline.from_pretrained(
    ficha["modelo_base"],
    motion_adapter=adapter,
    controlnet=controlnet,
    vae=vae,
    torch_dtype=torch.float16,
    local_files_only=True,
)
pipe.scheduler = DPMSolverMultistepScheduler.from_config(
    pipe.scheduler.config,
    algorithm_type="dpmsolver++",
    use_karras_sigmas=True,
)

# Load lightweight SD 1.5 IP-Adapter to lock Valeria's exact identity across ALL shots & future reels!
print("Cargando IP-Adapter SD1.5...")
pipe.load_ip_adapter("h94/IP-Adapter", subfolder="models", weight_name="ip-adapter_sd15.safetensors")
pipe.set_ip_adapter_scale(IP_SCALE)

# VRAM optimization: keep RTX 4060 safely well under 8 GB!
pipe.vae.enable_slicing()
pipe.vae.enable_tiling()
pipe.enable_attention_slicing("max")
pipe.enable_model_cpu_offload()

# Short, crisp identity core so total prompt stays < 68 tokens (no CLIP truncation!)
ID_CORE = (
    "1girl, solo, flat 2d anime, clean lineart, young woman, black hair, "
    "amber eyes, gold hoop earrings, red jacket, cream top"
)
NEG_PROMPT = ficha["negative_base"]

def load_16_poses(pose_name):
    pdir = os.path.join(BIBLIO, "poses", pose_name)
    # Sample 16 evenly spaced frames from the 20-frame reusable pose pack
    idxs = [int(round(i * 19 / (N_FRAMES - 1))) for i in range(N_FRAMES)]
    imgs = []
    for k in idxs:
        im = Image.open(os.path.join(pdir, f"pose_{k:03d}.png")).convert("RGB")
        if im.size != (W, H):
            im = im.resize((W, H), Image.Resampling.BILINEAR)
        imgs.append(im)
    return imgs

def draw_subtitle(pil_img, text):
    """Burns clean Esa Es Otra Historia kit-style subtitle on 1080x1920 vertical frame."""
    img = pil_img.copy()
    draw = ImageDraw.Draw(img, "RGBA")
    # Load bold Arial / Segoe UI on Windows
    font_paths = [
        r"C:\Windows\Fonts\segoeuib.ttf",
        r"C:\Windows\Fonts\arialbd.ttf",
        r"C:\Windows\Fonts\calibrib.ttf",
    ]
    font = None
    for fp in font_paths:
        if os.path.exists(fp):
            font = ImageFont.truetype(fp, 48)
            break
    if font is None:
        font = ImageFont.load_default()

    # Wrap text cleanly to max ~28 chars per line
    words = text.split()
    lines, cur = [], ""
    for w in words:
        cand = (cur + " " + w).strip()
        if len(cand) <= 28:
            cur = cand
        else:
            lines.append(cur)
            cur = w
    if cur:
        lines.append(cur)

    # Bottom safe area (y ~ 1540..1720) with subtle rounded dark cinematic pill
    line_h = 62
    total_h = len(lines) * line_h + 36
    y_top = 1560
    draw.rounded_rectangle(
        [(70, y_top - 18), (1010, y_top + total_h - 18)],
        radius=22,
        fill=(14, 12, 24, 185),
        outline=(235, 185, 105, 160),
        width=3,
    )
    for i, ln in enumerate(lines):
        bbox = draw.textbbox((0, 0), ln, font=font)
        tw = bbox[2] - bbox[0]
        tx = (1080 - tw) // 2
        ty = y_top + i * line_h
        # Soft drop shadow + crisp warm-white text
        draw.text((tx + 3, ty + 3), ln, font=font, fill=(0, 0, 0, 230))
        draw.text((tx, ty), ln, font=font, fill=(255, 247, 232, 255))
    return img

def upscale_9x16(img):
    """Scales 448x704 cleanly to fill 1080x1920 (crop tiny side margins cleanly, no white bars)."""
    # 448/704 = 0.636; 1080/1920 = 0.5625 -> fit height=1920 -> width=1222 -> center-crop 1080
    scaled = img.resize((1222, 1920), Image.Resampling.LANCZOS)
    left = (1222 - 1080) // 2
    return scaled.crop((left, 0, left + 1080, 1920))

shot_mp4s = []
summary_thumbs = []
t0_all = time.time()

for s_idx, toma in enumerate(guion["tomas"]):
    tid = toma["id"]
    t_dir = os.path.join(OUT_DIR, tid)
    os.makedirs(t_dir, exist_ok=True)
    esc_txt = util["escenarios"].get(toma["escenario"], "")
    prop_txt = util["utileria"].get(toma.get("utileria", ""), "")
    # Keep prompt crisp & under 70 tokens
    parts = [toma["accion"], ID_CORE, esc_txt]
    if prop_txt:
        parts.append(prop_txt)
    prompt = ", ".join(p for p in parts if p)

    cond_frames = load_16_poses(toma["pose"])
    torch.cuda.empty_cache()
    gc.collect()
    torch.cuda.reset_peak_memory_stats()

    print(f"\n[{s_idx+1}/{len(guion['tomas'])}] Generando {tid} (pose={toma['pose']}, seed={toma['seed']})...")
    t_start = time.time()
    with torch.inference_mode():
        out = pipe(
            prompt=prompt,
            negative_prompt=NEG_PROMPT,
            num_frames=N_FRAMES,
            height=H,
            width=W,
            ip_adapter_image=ref_img,
            conditioning_frames=cond_frames,
            controlnet_conditioning_scale=CN_SCALE,
            num_inference_steps=STEPS,
            guidance_scale=CFG,
            decode_chunk_size=4,
            generator=torch.Generator("cuda").manual_seed(toma["seed"]),
        )
    frames = out.frames[0]
    peak_gb = torch.cuda.max_memory_allocated() / (1024 ** 3)
    dt = time.time() - t_start
    print(f"  -> Listo en {dt:.1f}s | Pico VRAM: {peak_gb:.2f} GB")

    # Save raw frames + upscaled subtitled frames
    sub_dir = os.path.join(t_dir, "sub")
    os.makedirs(sub_dir, exist_ok=True)
    for fi, fr in enumerate(frames):
        fr.save(os.path.join(t_dir, f"raw_{fi:03d}.png"))
        up = upscale_9x16(fr)
        sub_im = draw_subtitle(up, toma["subtitulo"])
        sub_im.save(os.path.join(sub_dir, f"f_{fi:03d}.jpg"), quality=92)

    # Save 3 keyframes (start, mid, end) for our visual inspection sheet
    summary_thumbs.append((frames[1], frames[8], frames[14]))

    # Encode this shot to MP4 at its paced FPS -> 24fps smooth
    shot_mp4 = os.path.join(OUT_DIR, f"{tid}.mp4")
    fps_in = str(toma["fps_salida"])
    subprocess.run(
        [
            "ffmpeg", "-y", "-framerate", fps_in,
            "-i", os.path.join(sub_dir, "f_%03d.jpg"),
            "-vf", "fps=24",
            "-c:v", "libx264", "-crf", "18", "-pix_fmt", "yuv420p",
            shot_mp4,
        ],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    shot_mp4s.append(shot_mp4)
    torch.cuda.empty_cache()
    gc.collect()

# Create 1.4s clean closing card ("ESA ES OTRA HISTORIA") using last frame dimmed
last_bg = upscale_9x16(summary_thumbs[-1][2]).convert("RGBA")
overlay = Image.new("RGBA", (1080, 1920), (10, 10, 22, 185))
card = Image.alpha_composite(last_bg, overlay).convert("RGB")
cdraw = ImageDraw.Draw(card)
try:
    f_big = ImageFont.truetype(r"C:\Windows\Fonts\segoeuib.ttf", 78)
    f_sub = ImageFont.truetype(r"C:\Windows\Fonts\segoeui.ttf", 38)
except Exception:
    f_big = ImageFont.load_default()
    f_sub = ImageFont.load_default()

title_lines = ["ESA ES", "OTRA HISTORIA"]
for idx, tl in enumerate(title_lines):
    bb = cdraw.textbbox((0, 0), tl, font=f_big)
    tw = bb[2] - bb[0]
    cdraw.text(((1080 - tw) // 2 + 4, 780 + idx * 95 + 4), tl, font=f_big, fill=(0, 0, 0))
    cdraw.text(((1080 - tw) // 2, 780 + idx * 95), tl, font=f_big, fill=(248, 206, 126))
sub_t = "Demo 2D Local · Personaje Consistente"
bb2 = cdraw.textbbox((0, 0), sub_t, font=f_sub)
cdraw.text(((1080 - (bb2[2] - bb2[0])) // 2, 1010), sub_t, font=f_sub, fill=(225, 220, 235))

outro_img = os.path.join(OUT_DIR, "outro_card.jpg")
card.save(outro_img, quality=92)
outro_mp4 = os.path.join(OUT_DIR, "outro.mp4")
subprocess.run(
    [
        "ffmpeg", "-y", "-loop", "1", "-t", "1.4", "-i", outro_img,
        "-vf", "fade=t=in:st=0:d=0.35,fade=t=out:st=1.05:d=0.35,fps=24",
        "-c:v", "libx264", "-crf", "18", "-pix_fmt", "yuv420p",
        outro_mp4,
    ],
    check=True,
    stdout=subprocess.DEVNULL,
    stderr=subprocess.DEVNULL,
)
shot_mp4s.append(outro_mp4)

# Concatenate all shots into final 15s vertical MP4
concat_txt = os.path.join(OUT_DIR, "concat.txt")
with open(concat_txt, "w", encoding="utf-8") as cf:
    for p in shot_mp4s:
        cf.write(f"file '{p.replace(chr(92), '/')}'\n")

final_mp4 = os.path.join(OUT_DIR, "demo_historia_15s.mp4")
subprocess.run(
    [
        "ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", concat_txt,
        "-c:v", "libx264", "-crf", "18", "-pix_fmt", "yuv420p", "-movflags", "+faststart",
        final_mp4,
    ],
    check=True,
    stdout=subprocess.DEVNULL,
    stderr=subprocess.DEVNULL,
)

# Save 6x3 inspection contact sheet (3 frames per shot x 6 shots = 18 panels!)
tw, th = 224, 352
sheet = Image.new("RGB", (tw * 6, th * 3), (12, 12, 20))
for col, (im0, im1, im2) in enumerate(summary_thumbs):
    for row, im in enumerate((im0, im1, im2)):
        sheet.paste(im.resize((tw, th), Image.Resampling.LANCZOS), (col * tw, row * th))
sheet_path = os.path.join(OUT_DIR, "hoja_6_tomas.jpg")
sheet.save(sheet_path, quality=90)

total_min = (time.time() - t0_all) / 60.0
print(f"\n=== COMPLETADO en {total_min:.1f} min ===")
print("Sheet:", sheet_path)
print("MP4:", final_mp4)
