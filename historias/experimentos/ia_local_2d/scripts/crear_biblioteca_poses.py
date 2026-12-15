import json
import math
import os
import subprocess
import cv2
import numpy as np
from PIL import Image

W, H = 448, 704
N_FRAMES = 20
POSES_ROOT = r"c:\videos\ia_local\biblioteca\poses"
os.makedirs(POSES_ROOT, exist_ok=True)

KEYS = [
    "0_nose", "1_neck",
    "2_rshoulder", "3_relbow", "4_rwrist",
    "5_lshoulder", "6_lelbow", "7_lwrist",
    "8_rhip", "9_rknee", "10_rankle",
    "11_lhip", "12_lknee", "13_lankle",
    "14_reye", "15_leye", "16_rear", "17_lear",
]

LIMBS = [
    (1, 2), (1, 5), (2, 3), (3, 4), (5, 6), (6, 7),
    (1, 8), (8, 9), (9, 10), (1, 11), (11, 12), (12, 13),
    (1, 0), (0, 14), (14, 16), (0, 15), (15, 17),
]
COLORS = [
    (255, 0, 0), (255, 85, 0), (255, 170, 0), (255, 255, 0),
    (170, 255, 0), (85, 255, 0), (0, 255, 0), (0, 255, 85),
    (0, 255, 170), (0, 255, 255), (0, 170, 255), (0, 85, 255),
    (0, 0, 255), (85, 0, 255), (170, 0, 255), (255, 0, 255),
    (255, 0, 170), (255, 0, 85),
]

def draw_openpose_frame(pts_dict, stickwidth=4):
    canvas = np.zeros((H, W, 3), dtype=np.uint8)
    pts = [pts_dict.get(k) for k in KEYS]
    for l_idx, (a, b) in enumerate(LIMBS):
        if pts[a] is None or pts[b] is None:
            continue
        x1, y1 = pts[a]
        x2, y2 = pts[b]
        # Skip if both completely off-canvas
        if (y1 > H + 120 and y2 > H + 120) or (y1 < -120 and y2 < -120):
            continue
        mx, my = (x1 + x2) / 2.0, (y1 + y2) / 2.0
        length = math.hypot(x2 - x1, y2 - y1)
        if length < 1.0:
            continue
        angle = math.degrees(math.atan2(y2 - y1, x2 - x1))
        poly = cv2.ellipse2Poly((int(mx), int(my)), (int(length / 2.0), stickwidth), int(angle), 0, 360, 1)
        col_bgr = COLORS[l_idx][::-1]
        cur = canvas.copy()
        cv2.fillConvexPoly(cur, poly, col_bgr)
        canvas = cv2.addWeighted(canvas, 0.4, cur, 0.6, 0)

    for j_idx, pt in enumerate(pts):
        if pt is None:
            continue
        x, y = pt
        if -10 <= x <= W + 10 and -10 <= y <= H + 10:
            col_bgr = COLORS[j_idx % len(COLORS)][::-1]
            cv2.circle(canvas, (int(x), int(y)), stickwidth, col_bgr, thickness=-1)
    return canvas

def save_pose_pack(name, frames_pts, stickwidth=4):
    pdir = os.path.join(POSES_ROOT, name)
    os.makedirs(pdir, exist_ok=True)
    imgs = []
    for idx, pts in enumerate(frames_pts):
        arr = draw_openpose_frame(pts, stickwidth=stickwidth)
        cv2.imwrite(os.path.join(pdir, f"pose_{idx:03d}.png"), arr)
        imgs.append(Image.fromarray(cv2.cvtColor(arr, cv2.COLOR_BGR2RGB)))
    # Save 5x4 preview sheet
    sheet = Image.new("RGB", (W * 5, H * 4))
    for i, im in enumerate(imgs[:20]):
        r, c = divmod(i, 5)
        sheet.paste(im, (c * W, r * H))
    sheet.resize((900, int(900 * (4 * H) / (5 * W))), Image.Resampling.LANCZOS).save(
        os.path.join(pdir, "preview_sheet.jpg"), quality=85
    )
    print(f"Saved pose pack '{name}' ({len(imgs)} frames)")

def head_from_neck(nx, ny, scale, yaw_deg=0.0, tilt_deg=0.0):
    """Computes clean COCO-18 face keypoints (nose, eyes, ears) from neck position."""
    yaw = math.radians(yaw_deg)
    tilt = math.radians(tilt_deg)
    hx = nx + math.sin(tilt) * (48 * scale)
    hy = ny - math.cos(tilt) * (48 * scale)
    # Horizontal offset from yaw
    dx = math.sin(yaw) * (24 * scale)
    cos_y = math.cos(yaw)
    nose = (hx + dx, hy + 4 * scale)
    reye = (hx + dx - 16 * scale * cos_y, hy - 14 * scale)
    leye = (hx + dx + 16 * scale * cos_y, hy - 14 * scale)
    rear = (hx - 32 * scale * cos_y + dx * 0.2, hy - 6 * scale)
    lear = (hx + 32 * scale * cos_y + dx * 0.2, hy - 6 * scale)
    return nose, reye, leye, rear, lear

# 1. CAMINAR_FRENTE (Medium-Full walking forward, crisp upper body & dynamic arm/leg stride)
f_walk = []
for i in range(N_FRAMES):
    t = i / (N_FRAMES - 1)
    ph = t * 2.0 * math.pi  # 1 full smooth stride cycle
    bob = -abs(math.sin(ph)) * 12.0
    sway = math.sin(ph) * 10.0
    sc = 1.05 + 0.08 * t  # subtle walk-closer camera push!
    nx, ny = 224 + sway, 195 + bob
    nose, reye, leye, rear, lear = head_from_neck(nx, ny, sc * 0.85, yaw_deg=6 * math.sin(ph), tilt_deg=3 * math.sin(ph))
    rs = (nx - 54 * sc, ny + 12 * sc + math.sin(ph) * 5)
    ls = (nx + 54 * sc, ny + 12 * sc - math.sin(ph) * 5)
    # Opposing arm swing
    r_sw = math.sin(ph)
    l_sw = -math.sin(ph)
    re = (rs[0] - 18 * sc, rs[1] + (74 - 16 * r_sw) * sc)
    rw = (re[0] + (10 + 18 * r_sw) * sc, re[1] + (68 - 26 * r_sw) * sc)
    le = (ls[0] + 18 * sc, ls[1] + (74 - 16 * l_sw) * sc)
    lw = (le[0] - (10 + 18 * l_sw) * sc, le[1] + (68 - 26 * l_sw) * sc)
    rh = (nx - 34 * sc + sway * 0.3, ny + 168 * sc)
    lh = (nx + 34 * sc + sway * 0.3, ny + 168 * sc)
    # Opposing leg stride
    rk = (rh[0] - 6 * sc, rh[1] + (122 + 24 * l_sw) * sc)
    ra = (rk[0] - 4 * sc, rk[1] + (125 + 22 * l_sw) * sc)
    lk = (lh[0] + 6 * sc, lh[1] + (122 + 24 * r_sw) * sc)
    la = (lk[0] + 4 * sc, lk[1] + (125 + 22 * r_sw) * sc)
    f_walk.append({
        "0_nose": nose, "1_neck": (nx, ny),
        "2_rshoulder": rs, "3_relbow": re, "4_rwrist": rw,
        "5_lshoulder": ls, "6_lelbow": le, "7_lwrist": lw,
        "8_rhip": rh, "9_rknee": rk, "10_rankle": ra,
        "11_lhip": lh, "12_lknee": lk, "13_lankle": la,
        "14_reye": reye, "15_leye": leye, "16_rear": rear, "17_lear": lear,
    })
save_pose_pack("caminar_frente", f_walk, stickwidth=4)

# 2. GIRO_ALERTA (Medium Close-Up: face large & crisp! Looks left -> sudden alert head turn right + raises hand toward shoulder)
f_alert = []
for i in range(N_FRAMES):
    t = i / (N_FRAMES - 1)
    # Smooth S-curve turn between frame 4 and frame 14
    s = max(0.0, min(1.0, (t - 0.15) / 0.55))
    ease = s * s * (3 - 2 * s)
    sc = 1.55
    nx, ny = 228 - 10 * ease, 285 - 6 * math.sin(ease * math.pi)
    yaw = -24 + 48 * ease  # turns cleanly from left (-24 deg) to right (+24 deg)!
    tilt = -4 + 9 * ease
    nose, reye, leye, rear, lear = head_from_neck(nx, ny, sc * 0.92, yaw_deg=yaw, tilt_deg=tilt)
    rs = (nx - 78 * sc * 0.85, ny + 18 * sc)
    ls = (nx + 78 * sc * 0.85, ny + 18 * sc)
    # Right hand rises dramatically from waist up to chest/chin in alert reaction!
    re = (rs[0] - 28 * sc + 15 * ease, rs[1] + (105 - 20 * ease) * sc)
    rw = (rs[0] - 20 + 75 * ease, rs[1] + (190 - 155 * ease) * sc)
    le = (ls[0] + 22 * sc, ls[1] + 108 * sc)
    lw = (le[0] - 8 * sc, le[1] + 98 * sc)
    rh = (nx - 48 * sc, ny + 255 * sc)
    lh = (nx + 48 * sc, ny + 255 * sc)
    f_alert.append({
        "0_nose": nose, "1_neck": (nx, ny),
        "2_rshoulder": rs, "3_relbow": re, "4_rwrist": rw,
        "5_lshoulder": ls, "6_lelbow": le, "7_lwrist": lw,
        "8_rhip": rh, "11_lhip": lh,
        "14_reye": reye, "15_leye": leye, "16_rear": rear, "17_lear": lear,
    })
save_pose_pack("giro_alerta", f_alert, stickwidth=5)

# 3. PRIMER_PLANO_ASOMBRO (Tight Dramatic Portrait: huge crisp face, subtle lean-in, both hands/one hand rising near collarbone)
f_close = []
for i in range(N_FRAMES):
    t = i / (N_FRAMES - 1)
    ease = t * t * (3 - 2 * t)
    sc = 1.95 + 0.14 * ease  # subtle dramatic push-in!
    nx, ny = 224 + 6 * math.sin(t * math.pi), 385 - 12 * ease
    yaw = 10 - 14 * ease
    tilt = 4 - 7 * ease
    nose, reye, leye, rear, lear = head_from_neck(nx, ny, sc * 0.90, yaw_deg=yaw, tilt_deg=tilt)
    rs = (nx - 85 * sc * 0.85, ny + 22 * sc)
    ls = (nx + 85 * sc * 0.85, ny + 22 * sc)
    # Right hand rises gently near collar/chin with emotion
    re = (rs[0] - 12 * sc, rs[1] + (115 - 25 * ease) * sc)
    rw = (nx - 36 * sc + 16 * ease, ny + (95 - 52 * ease) * sc)
    le = (ls[0] + 15 * sc, ls[1] + 115 * sc)
    lw = (le[0] - 12 * sc, le[1] + 95 * sc)
    f_close.append({
        "0_nose": nose, "1_neck": (nx, ny),
        "2_rshoulder": rs, "3_relbow": re, "4_rwrist": rw,
        "5_lshoulder": ls, "6_lelbow": le, "7_lwrist": lw,
        "14_reye": reye, "15_leye": leye, "16_rear": rear, "17_lear": lear,
    })
save_pose_pack("primer_plano_asombro", f_close, stickwidth=6)

# 4 & 5. Extract real Mixamo poses (Sneak Walk + Petting Animal) cleanly into 448x704 via Blender headless
BLENDER_EXTRACTOR = r"c:\videos\ia_local\_extract_mixamo_20.py"
with open(BLENDER_EXTRACTOR, "w", encoding="utf-8") as bf:
    bf.write(r'''
import bpy, json, os
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view

W, H = 448, 704
OUT_TMP = r"c:\videos\ia_local\biblioteca\poses\_mixamo_extracted.json"

def extract_one(fbx_path, frame_list, cam_offset, look_offset, follow_hips=False):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.fbx(filepath=fbx_path)
    arm = next(o for o in bpy.data.objects if o.type == "ARMATURE")
    scene = bpy.context.scene
    scene.render.resolution_x = W
    scene.render.resolution_y = H
    cam_data = bpy.data.cameras.new("Cam")
    cam_data.lens = 50.0
    cam_obj = bpy.data.objects.new("Cam", cam_data)
    scene.collection.objects.link(cam_obj)
    scene.camera = cam_obj

    def get_bone(sub, tail=False):
        for pb in arm.pose.bones:
            if pb.name.lower().endswith(sub.lower()):
                return arm.matrix_world @ (pb.tail if tail else pb.head)
        return None

    res = []
    for f in frame_list:
        scene.frame_set(f)
        bpy.context.view_layer.update()
        hips = get_bone("hips")
        base_xy = Vector((hips.x, hips.y, 0.0)) if follow_hips else Vector((0.0, 0.0, 0.0))
        cam_obj.location = base_xy + Vector(cam_offset)
        direction = (base_xy + Vector(look_offset)) - cam_obj.location
        cam_obj.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
        bpy.context.view_layer.update()

        def proj(pt):
            co = world_to_camera_view(scene, cam_obj, pt)
            return [round(co.x * W, 2), round((1.0 - co.y) * H, 2)]

        neck = get_bone("neck")
        head_base = get_bone("head")
        head_top = get_bone("head", tail=True)
        head_pb = next(pb for pb in arm.pose.bones if pb.name.lower().endswith("head"))
        head_mat = arm.matrix_world @ head_pb.matrix
        head_c = head_base.lerp(head_top, 0.45)
        fwd = (head_mat.to_3x3() @ Vector((0, 0, 1))).normalized()
        right = (head_mat.to_3x3() @ Vector((-1, 0, 0))).normalized()
        up = (head_mat.to_3x3() @ Vector((0, 1, 0))).normalized()
        res.append({
            "0_nose": proj(head_c + fwd * 0.10),
            "1_neck": proj(neck),
            "2_rshoulder": proj(get_bone("rightarm")),
            "3_relbow": proj(get_bone("rightforearm")),
            "4_rwrist": proj(get_bone("righthand")),
            "5_lshoulder": proj(get_bone("leftarm")),
            "6_lelbow": proj(get_bone("leftforearm")),
            "7_lwrist": proj(get_bone("lefthand")),
            "8_rhip": proj(get_bone("rightupleg")),
            "9_rknee": proj(get_bone("rightleg")),
            "10_rankle": proj(get_bone("rightfoot")),
            "11_lhip": proj(get_bone("leftupleg")),
            "12_lknee": proj(get_bone("leftleg")),
            "13_lankle": proj(get_bone("leftfoot")),
            "14_reye": proj(head_c + fwd * 0.07 + right * 0.035 + up * 0.03),
            "15_leye": proj(head_c + fwd * 0.07 - right * 0.035 + up * 0.03),
            "16_rear": proj(head_c + right * 0.075 + up * 0.015),
            "17_lear": proj(head_c - right * 0.075 + up * 0.015),
        })
    return res

out = {
    "caminar_sigilo": extract_one(
        r"c:\videos\entrada\modelos3d\Sneak Walk.fbx",
        [1 + int(round(i * 25 / 19)) for i in range(20)],
        cam_offset=(1.15, -2.45, 0.88),
        look_offset=(0.12, -0.10, 0.62),
        follow_hips=True,
    ),
    "alcance_carta": extract_one(
        r"c:\videos\entrada\modelos3d\Petting Animal.fbx",
        [20 + i * 6 for i in range(20)],
        cam_offset=(0.30, -2.65, 1.25),
        look_offset=(-0.12, 0.0, 1.15),
        follow_hips=False,
    ),
}
with open(OUT_TMP, "w", encoding="utf-8") as fp:
    json.dump(out, fp)
print("Mixamo 20-frame poses extracted!")
''')

subprocess.run([r"C:\Program Files\Blender Foundation\Blender 5.2\blender.exe", "--background", "--python", BLENDER_EXTRACTOR], check=True)
with open(r"c:\videos\ia_local\biblioteca\poses\_mixamo_extracted.json", "r", encoding="utf-8") as fp:
    mx = json.load(fp)
save_pose_pack("caminar_sigilo", mx["caminar_sigilo"], stickwidth=4)
save_pose_pack("alcance_carta", mx["alcance_carta"], stickwidth=4)
print("ALL 5 REUSABLE POSE PACKS READY!")
