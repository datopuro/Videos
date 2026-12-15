import os
os.environ["HF_HOME"] = r"c:\videos\ia_local\hf_cache"
os.environ["HF_HUB_DISABLE_SYMLINKS_WARNING"] = "1"
os.environ["HF_HUB_OFFLINE"] = "1"

import json
import torch
from diffusers import StableDiffusionPipeline, DPMSolverMultistepScheduler, AutoencoderKL
from PIL import Image

FICHA_PATH = r"c:\videos\ia_local\biblioteca\personajes\valeria\ficha.json"
OUT_DIR = r"c:\videos\ia_local\biblioteca\personajes\valeria"
with open(FICHA_PATH, "r", encoding="utf-8") as f:
    ficha = json.load(f)

vae = AutoencoderKL.from_pretrained("stabilityai/sd-vae-ft-mse", torch_dtype=torch.float16, local_files_only=True)
pipe = StableDiffusionPipeline.from_pretrained(
    ficha["modelo_base"], vae=vae, torch_dtype=torch.float16, safety_checker=None, local_files_only=True
)
pipe.scheduler = DPMSolverMultistepScheduler.from_config(
    pipe.scheduler.config, algorithm_type="dpmsolver++", use_karras_sigmas=True
)
pipe.to("cuda")

prompt = (
    "portrait, upper body, front view, looking at viewer, gentle confident expression, "
    + ficha["prompt_identidad"]
    + ", simple warm twilight background, masterpiece, crisp 2d cartoon art"
)
neg = ficha["negative_base"]

# Generate 3 crisp reference candidates in ~10 seconds so we pick the cleanest face!
cands = []
for idx, seed in enumerate([42, 108, 777]):
    with torch.inference_mode():
        img = pipe(
            prompt=prompt,
            negative_prompt=neg,
            width=512,
            height=768,
            num_inference_steps=26,
            guidance_scale=7.0,
            generator=torch.Generator("cuda").manual_seed(seed),
        ).images[0]
    p = os.path.join(OUT_DIR, f"candidato_{idx+1}_s{seed}.png")
    img.save(p)
    cands.append(img)
    print("Saved candidate:", p)

sheet = Image.new("RGB", (512 * 3, 768))
for i, im in enumerate(cands):
    sheet.paste(im, (i * 512, 0))
sp = os.path.join(OUT_DIR, "candidatos_sheet.jpg")
sheet.save(sp, quality=92)
print("Saved sheet:", sp)
