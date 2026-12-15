import bpy
import sys
import os
import math
import random
from mathutils import Vector, Euler

# ---------------------------------------------------------------------------
# Demo Blender 5.2 Headless + Mixamo FBX + 2D Toon Cel Shader (9:16, 24fps)
# Uso:
#   blender --background --python construir_mixamo.py -- muestras
#   blender --background --python construir_mixamo.py -- video
# ---------------------------------------------------------------------------

OUT_DIR = r"C:\Users\krisn\.gemini\antigravity\brain\bd0da9a5-fabe-427f-ba0b-483176b2c521\scratch\demo_mixamo"
FBX_SNEAK = r"c:\videos\entrada\modelos3d\Sneak Walk.fbx"
FBX_PET = r"c:\videos\entrada\modelos3d\Petting Animal.fbx"

os.makedirs(OUT_DIR, exist_ok=True)
FRAMES_DIR = os.path.join(OUT_DIR, "frames")
SAMPLES_DIR = os.path.join(OUT_DIR, "muestras")
os.makedirs(FRAMES_DIR, exist_ok=True)
os.makedirs(SAMPLES_DIR, exist_ok=True)

# Parse CLI args after "--"
argv = sys.argv
mode = "muestras"
if "--" in argv:
    extra = argv[argv.index("--") + 1:]
    if extra:
        mode = extra[0].strip().lower()

# ---------------------------------------------------------------------------
# 1. Reset scene & configure EEVEE for crisp 2D Toon 9:16
# ---------------------------------------------------------------------------
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = "BLENDER_EEVEE"
scene.render.resolution_x = 1080
scene.render.resolution_y = 1920
scene.render.resolution_percentage = 100
scene.render.fps = 24
scene.render.image_settings.file_format = "JPEG"
scene.render.image_settings.quality = 92

# EEVEE quality settings (fast & crisp on RTX 4060)
if hasattr(scene.eevee, "taa_render_samples"):
    scene.eevee.taa_render_samples = 24
if hasattr(scene.eevee, "use_gtao"):
    scene.eevee.use_gtao = True

# Standard view transform keeps 2D cartoon colors vivid and graphic
scene.view_settings.view_transform = "Standard"
scene.view_settings.look = "None"
scene.view_settings.exposure = 0.05

# ---------------------------------------------------------------------------
# 2. 2D Toon / Cel Shader & Ink Outline Builders
# ---------------------------------------------------------------------------
def srgb_to_lin(c):
    return tuple(((v / 12.92) if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4) for v in c)

def hex_col(h):
    h = h.lstrip("#")
    rgb = tuple(int(h[i:i+2], 16) / 255.0 for i in (0, 2, 4))
    return srgb_to_lin(rgb) + (1.0,)

def make_ink_mat(name="Ink_Outline", hex_color="#120C1C"):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    mat.use_backface_culling = True
    if hasattr(mat, "use_backface_culling_shadow"):
        mat.use_backface_culling_shadow = True
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    em = nt.nodes.new("ShaderNodeEmission")
    em.inputs["Color"].default_value = hex_col(hex_color)
    em.inputs["Strength"].default_value = 1.0
    nt.links.new(em.outputs["Emission"], out.inputs["Surface"])
    return mat

def make_toon_mat(name, col_shadow, col_mid, col_light, rim_hex="#FFD180", rim_strength=0.38,
                  stop1=0.22, stop2=0.62, brick=False, brick_col2=None):
    """3-band graphic-novel cel shader using Diffuse -> ShaderToRGB -> ColorRamp + Fresnel Rim."""
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    diff = nt.nodes.new("ShaderNodeBsdfDiffuse")
    diff.inputs["Color"].default_value = (1.0, 1.0, 1.0, 1.0)
    diff.inputs["Roughness"].default_value = 0.8

    s2rgb = nt.nodes.new("ShaderNodeShaderToRGB")
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.interpolation = "CONSTANT"
    # 3 crisp cel bands
    e0 = ramp.color_ramp.elements[0]
    e0.position = 0.0
    e0.color = hex_col(col_shadow)
    e1 = ramp.color_ramp.elements[1]
    e1.position = stop1
    e1.color = hex_col(col_mid)
    e2 = ramp.color_ramp.elements.new(stop2)
    e2.color = hex_col(col_light)

    nt.links.new(diff.outputs["BSDF"], s2rgb.inputs["Shader"])
    nt.links.new(s2rgb.outputs["Color"], ramp.inputs["Fac"])

    base_out = ramp.outputs["Color"]

    if brick and brick_col2:
        tex_coord = nt.nodes.new("ShaderNodeTexCoord")
        brk = nt.nodes.new("ShaderNodeTexBrick")
        brk.inputs["Scale"].default_value = 3.2
        brk.inputs["Mortar Size"].default_value = 0.035
        brk.inputs["Mortar Smooth"].default_value = 0.0
        brk.inputs["Color1"].default_value = (1.0, 1.0, 1.0, 1.0)
        brk.inputs["Color2"].default_value = hex_col(brick_col2)
        brk.inputs["Mortar"].default_value = hex_col("#1C172B")
        nt.links.new(tex_coord.outputs["Object"], brk.inputs["Vector"])

        mix_b = nt.nodes.new("ShaderNodeMix")
        mix_b.data_type = "RGBA"
        mix_b.blend_type = "MULTIPLY"
        mix_b.inputs["Factor"].default_value = 0.52
        nt.links.new(base_out, mix_b.inputs[6])
        nt.links.new(brk.outputs["Color"], mix_b.inputs[7])
        base_out = mix_b.outputs[2]

    if rim_strength > 0.0:
        lw = nt.nodes.new("ShaderNodeLayerWeight")
        lw.inputs["Blend"].default_value = 0.32
        rim_ramp = nt.nodes.new("ShaderNodeValToRGB")
        rim_ramp.color_ramp.interpolation = "CONSTANT"
        rim_ramp.color_ramp.elements[0].position = 0.0
        rim_ramp.color_ramp.elements[0].color = (0.0, 0.0, 0.0, 1.0)
        rim_ramp.color_ramp.elements[1].position = 0.66
        rim_ramp.color_ramp.elements[1].color = (1.0, 1.0, 1.0, 1.0)
        nt.links.new(lw.outputs["Facing"], rim_ramp.inputs["Fac"])

        # Mask rim slightly by lit side so shadows don't glow unnaturally
        mul_mask = nt.nodes.new("ShaderNodeMath")
        mul_mask.operation = "MULTIPLY"
        mul_mask.inputs[1].default_value = rim_strength
        nt.links.new(rim_ramp.outputs["Color"], mul_mask.inputs[0])

        mix_rim = nt.nodes.new("ShaderNodeMix")
        mix_rim.data_type = "RGBA"
        mix_rim.blend_type = "MIX"
        mix_rim.inputs[7].default_value = hex_col(rim_hex)
        nt.links.new(mul_mask.outputs["Value"], mix_rim.inputs["Factor"])
        nt.links.new(base_out, mix_rim.inputs[6])
        base_out = mix_rim.outputs[2]

    em = nt.nodes.new("ShaderNodeEmission")
    em.inputs["Strength"].default_value = 1.0
    nt.links.new(base_out, em.inputs["Color"])
    nt.links.new(em.outputs["Emission"], out.inputs["Surface"])
    return mat

def make_glow_mat(name, hex_color, strength=5.0):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    em = nt.nodes.new("ShaderNodeEmission")
    em.inputs["Color"].default_value = hex_col(hex_color)
    em.inputs["Strength"].default_value = strength
    nt.links.new(em.outputs["Emission"], out.inputs["Surface"])
    return mat

def add_ink_outline(obj, ink_mat, thickness=0.012):
    """Adds crisp inverted-hull 2D cartoon ink outline to a mesh."""
    if len(obj.data.materials) == 0:
        obj.data.materials.append(ink_mat)
        return
    obj.data.materials.append(ink_mat)
    slot_idx = len(obj.data.materials) - 1
    mod = obj.modifiers.new(name="InkOutline", type="SOLIDIFY")
    mod.thickness = thickness
    mod.offset = 1.0
    mod.use_flip_normals = True
    mod.material_offset = slot_idx
    mod.use_rim = False

# Shared materials
MAT_INK = make_ink_mat("Ink_Outline", "#100A19")
# Hero stylish cartoon suit (vermilion-coral coat + deep navy undersuit)
MAT_HERO_SUIT = make_toon_mat("Hero_Suit", "#431D38", "#B33B40", "#E86A53", rim_hex="#FFD584", rim_strength=0.45, stop1=0.14, stop2=0.52)
MAT_HERO_JOINTS = make_toon_mat("Hero_Joints", "#141628", "#282F4E", "#46557E", rim_hex="#8AD4FF", rim_strength=0.35, stop1=0.16, stop2=0.55)

# Environment cartoon materials
MAT_GROUND = make_toon_mat("Cobble_Ground", "#1B1E36", "#313659", "#5B5478", rim_hex="#FFBD73", rim_strength=0.0, stop1=0.10, stop2=0.42, brick=True, brick_col2="#B8A9C9")
MAT_SIDEWALK = make_toon_mat("Sidewalk", "#242442", "#474368", "#74698D", rim_strength=0.0, stop1=0.12, stop2=0.46)
MAT_WALL_WARM = make_toon_mat("Wall_Terracotta", "#261B38", "#5A3852", "#9A5B63", rim_strength=0.0, stop1=0.12, stop2=0.48)
MAT_WALL_BLUE = make_toon_mat("Wall_Slate", "#19203A", "#33426B", "#586E99", rim_strength=0.0, stop1=0.12, stop2=0.48)
MAT_TRIM = make_toon_mat("Stone_Trim", "#1D1A30", "#3D3959", "#696185", rim_strength=0.0, stop1=0.15, stop2=0.50)
MAT_IRON = make_toon_mat("Wrought_Iron", "#0D0E1A", "#1C2138", "#354061", rim_hex="#FFCB7D", rim_strength=0.25, stop1=0.15, stop2=0.55)
MAT_FOLIAGE = make_toon_mat("Toon_Foliage", "#121D33", "#1F3B4D", "#35666B", rim_hex="#FFB770", rim_strength=0.22, stop1=0.14, stop2=0.50)
MAT_TRUNK = make_toon_mat("Toon_Trunk", "#181224", "#36273B", "#593E4F", rim_strength=0.0, stop1=0.15, stop2=0.50)
MAT_LAMP_GLOW = make_glow_mat("Lamp_Glow", "#FFD380", strength=7.0)
MAT_WIN_GLOW = make_glow_mat("Window_Glow", "#FFAE57", strength=3.6)
MAT_MOON_GLOW = make_glow_mat("Moon_Glow", "#FFE9B8", strength=2.6)
MAT_MOTE_GLOW = make_glow_mat("Mote_Glow", "#FFE299", strength=5.0)

# ---------------------------------------------------------------------------
# 3. Twilight Sky World (Gradient Indigo -> Plum -> Warm Horizon)
# ---------------------------------------------------------------------------
world = bpy.data.worlds.new("Twilight_World")
scene.world = world
world.use_nodes = True
wnt = world.node_tree
wnt.nodes.clear()
w_out = wnt.nodes.new("ShaderNodeOutputWorld")
w_bg = wnt.nodes.new("ShaderNodeBackground")
w_bg.inputs["Strength"].default_value = 0.85
w_tc = wnt.nodes.new("ShaderNodeTexCoord")
w_sep = wnt.nodes.new("ShaderNodeSeparateXYZ")
w_ramp = wnt.nodes.new("ShaderNodeValToRGB")
w_ramp.color_ramp.interpolation = "LINEAR"
e0 = w_ramp.color_ramp.elements[0]
e0.position = 0.0
e0.color = hex_col("#6B3B5C")
e1 = w_ramp.color_ramp.elements[1]
e1.position = 0.42
e1.color = hex_col("#101733")
e_mid = w_ramp.color_ramp.elements.new(0.16)
e_mid.color = hex_col("#2B2552")

wnt.links.new(w_tc.outputs["Generated"], w_sep.inputs["Vector"])
wnt.links.new(w_sep.outputs["Z"], w_ramp.inputs["Fac"])
wnt.links.new(w_ramp.outputs["Color"], w_bg.inputs["Color"])
wnt.links.new(w_bg.outputs["Background"], w_out.inputs["Surface"])

# ---------------------------------------------------------------------------
# 4. Build Stylized 2D-Toon Twilight Alley / Courtyard Set
#    Character walks along -Y from Y = 0 to Y = -10.6
# ---------------------------------------------------------------------------
def add_box(name, loc, scale, mat, rot=(0, 0, 0), outline=True, outline_thick=0.014):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc, rotation=rot)
    o = bpy.context.active_object
    o.name = name
    o.scale = scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    o.data.materials.append(mat)
    if outline:
        add_ink_outline(o, MAT_INK, thickness=outline_thick)
    return o

def add_cyl(name, loc, radius, depth, mat, verts=16, rot=(0, 0, 0), outline=True, outline_thick=0.012):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=radius, depth=depth, location=loc, rotation=rot)
    o = bpy.context.active_object
    o.name = name
    o.data.materials.append(mat)
    if outline:
        add_ink_outline(o, MAT_INK, thickness=outline_thick)
    return o

def add_sphere(name, loc, scale, mat, segs=18, rings=12, outline=True, outline_thick=0.018):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=segs, ring_count=rings, radius=1.0, location=loc)
    o = bpy.context.active_object
    o.name = name
    o.scale = scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    o.data.materials.append(mat)
    bpy.ops.object.shade_smooth()
    if outline:
        add_ink_outline(o, MAT_INK, thickness=outline_thick)
    return o

# Main cobblestone lane at Z = 0.0 (stretches Y = +6 to Y = -22)
add_box("Cobble_Lane", (0.0, -8.0, -0.10), (5.4, 30.0, 0.20), MAT_GROUND, outline=False)
# Raised sidewalks left & right
add_box("Sidewalk_L", (-3.1, -8.0, 0.06), (1.4, 30.0, 0.12), MAT_SIDEWALK, outline=True, outline_thick=0.012)
add_box("Sidewalk_R", (3.1, -8.0, 0.06), (1.4, 30.0, 0.12), MAT_SIDEWALK, outline=True, outline_thick=0.012)

# Stylized European/Graphic-Novel Townhouses along both sides
house_specs = [
    # (x, y, w, d, h, mat, side_sign)
    (-4.8,  2.5, 2.6, 5.2, 7.5, MAT_WALL_WARM, +1),
    (-4.9, -3.0, 2.8, 5.4, 8.6, MAT_WALL_BLUE, +1),
    (-4.8, -8.8, 2.6, 5.6, 7.8, MAT_WALL_WARM, +1),
    (-4.9, -14.5, 2.8, 5.2, 9.0, MAT_WALL_BLUE, +1),
    ( 4.8,  2.2, 2.6, 5.4, 8.2, MAT_WALL_BLUE, -1),
    ( 4.9, -3.5, 2.8, 5.2, 7.2, MAT_WALL_WARM, -1),
    ( 4.8, -9.2, 2.6, 5.5, 8.8, MAT_WALL_BLUE, -1),
    ( 4.9, -14.8, 2.8, 5.4, 7.6, MAT_WALL_WARM, -1),
]
for idx, (hx, hy, hw, hd, hh, hmat, sgn) in enumerate(house_specs):
    add_box(f"House_{idx}", (hx, hy, hh * 0.5), (hw, hd, hh), hmat, outline=True, outline_thick=0.02)
    # Cornice roof ledge
    add_box(f"Cornice_{idx}", (hx + sgn * 0.12, hy, hh + 0.12), (hw + 0.3, hd + 0.2, 0.24), MAT_TRIM, outline=True, outline_thick=0.015)
    # Stone plinth base
    add_box(f"Plinth_{idx}", (hx + sgn * 0.06, hy, 0.45), (hw + 0.12, hd + 0.05, 0.9), MAT_TRIM, outline=True, outline_thick=0.014)
    # Glowing upper windows facing the alley
    face_x = hx + sgn * (hw * 0.5 + 0.03)
    for wy_off in (-1.3, 1.3):
        for wz in (2.7, 5.1):
            if wz < hh - 1.0:
                add_box(f"WinFrame_{idx}_{wy_off}_{wz}", (face_x, hy + wy_off, wz), (0.12, 1.05, 1.45), MAT_TRIM, outline=True, outline_thick=0.012)
                add_box(f"WinGlass_{idx}_{wy_off}_{wz}", (face_x + sgn * 0.03, hy + wy_off, wz), (0.06, 0.82, 1.20), MAT_WIN_GLOW, outline=False)

# Background courtyard arch & distant silhouette building at +Y (behind character in front-facing camera!)
add_box("Back_Wall_L", (-2.6, 5.5, 2.2), (2.4, 0.6, 4.4), MAT_WALL_WARM, outline=True, outline_thick=0.018)
add_box("Back_Wall_R", ( 2.6, 5.5, 2.2), (2.4, 0.6, 4.4), MAT_WALL_WARM, outline=True, outline_thick=0.018)
add_box("Back_Arch_Top", (0.0, 5.5, 4.1), (7.6, 0.7, 0.9), MAT_TRIM, outline=True, outline_thick=0.018)
# Wrought-iron gate bars in the back arch
for gx in (-1.1, -0.7, -0.3, 0.1, 0.5, 0.9, 1.3):
    add_cyl(f"GateBar_{gx}", (gx, 5.5, 1.85), 0.025, 3.7, MAT_IRON, verts=8, outline=False)

# Distant silhouette buildings behind the courtyard wall (+Y = 12..18) for rich depth bokeh
add_box("Dist_Bldg_1", (-2.8, 12.5, 5.2), (4.2, 3.0, 10.4), MAT_WALL_BLUE, outline=True, outline_thick=0.025)
add_box("Dist_Bldg_2", ( 2.2, 14.0, 6.4), (4.6, 3.0, 12.8), MAT_WALL_WARM, outline=True, outline_thick=0.025)
for wz in (4.5, 6.8, 9.0):
    add_box(f"DistWin_{wz}", (1.5, 12.45, wz), (0.9, 0.1, 1.2), MAT_WIN_GLOW, outline=False)
    add_box(f"DistWinL_{wz}", (-2.2, 10.95, wz - 0.6), (0.9, 0.1, 1.2), MAT_WIN_GLOW, outline=False)

# Glowing stylized moon in upper sky behind character (+Y = 26, Z = 12.5)
add_sphere("Moon_Disc", (-1.8, 28.0, 12.8), (1.85, 0.2, 1.85), MAT_MOON_GLOW, segs=24, rings=16, outline=False)

# Stylized 2D-Toon Trees overhanging the lane
tree_spots = [
    (-2.6,  3.2, 1.0),
    ( 2.7, -0.6, 0.92),
    (-2.7, -5.8, 1.05),
    ( 2.8, -8.0, 0.95),
    (-2.6, -12.4, 1.0),
]
for tid, (tx, ty, ts) in enumerate(tree_spots):
    add_cyl(f"Trunk_{tid}", (tx, ty, 1.35 * ts), 0.14 * ts, 2.7 * ts, MAT_TRUNK, verts=10, outline=True, outline_thick=0.015)
    # Layered toon leaf puffs
    puffs = [
        (0.0, 0.0, 3.1, 1.25, 1.25, 0.95),
        (-0.55 if tx > 0 else 0.55, 0.3, 2.75, 0.95, 0.95, 0.78),
        (-0.35 if tx > 0 else 0.35, -0.45, 3.35, 0.90, 0.90, 0.75),
    ]
    for pid, (px, py, pz, sx, sy, sz) in enumerate(puffs):
        add_sphere(f"Leaf_{tid}_{pid}", (tx + px * ts, ty + py * ts, pz * ts), (sx * ts, sy * ts, sz * ts), MAT_FOLIAGE, outline=True, outline_thick=0.022)

# Vintage Streetlamps with real warm EEVEE lights
lamp_spots = [
    ( 2.35, -2.0),
    (-2.35, -6.4),
    ( 2.35, -9.8),
]
for lid, (lx, ly) in enumerate(lamp_spots):
    sgn = -1.0 if lx > 0 else 1.0
    add_cyl(f"LampPost_{lid}", (lx, ly, 1.85), 0.055, 3.7, MAT_IRON, verts=10, outline=True, outline_thick=0.012)
    add_cyl(f"LampBase_{lid}", (lx, ly, 0.25), 0.14, 0.50, MAT_IRON, verts=10, outline=True, outline_thick=0.012)
    add_box(f"LampArm_{lid}", (lx + sgn * 0.32, ly, 3.65), (0.68, 0.08, 0.08), MAT_IRON, outline=True, outline_thick=0.01)
    lantern_pos = (lx + sgn * 0.58, ly, 3.42)
    add_box(f"LanternGlow_{lid}", lantern_pos, (0.26, 0.26, 0.36), MAT_LAMP_GLOW, outline=False)
    add_box(f"LanternCap_{lid}", (lantern_pos[0], lantern_pos[1], lantern_pos[2] + 0.23), (0.36, 0.36, 0.10), MAT_IRON, outline=True, outline_thick=0.01)

    # Warm EEVEE Point light inside lantern casting crisp real shadow
    ldata = bpy.data.lights.new(f"LampLight_{lid}", type="POINT")
    ldata.energy = 340.0
    ldata.color = srgb_to_lin((1.0, 0.76, 0.44))
    ldata.shadow_soft_size = 0.28
    lobj = bpy.data.objects.new(f"LampLight_{lid}", ldata)
    lobj.location = (lantern_pos[0], lantern_pos[1], lantern_pos[2] - 0.15)
    scene.collection.objects.link(lobj)

# Key Directional Moonlight (cool crisp angle + real shadows)
sun_data = bpy.data.lights.new("Moon_Key", type="SUN")
sun_data.energy = 2.6
sun_data.color = srgb_to_lin((0.72, 0.84, 1.0))
sun_data.angle = math.radians(1.5)
sun_obj = bpy.data.objects.new("Moon_Key", sun_data)
sun_obj.rotation_euler = Euler((math.radians(48), math.radians(18), math.radians(215)), "XYZ")
scene.collection.objects.link(sun_obj)

# Subtle warm tracking fill light (parented/updated per frame to keep character face & cel steps readable!)
fill_data = bpy.data.lights.new("Hero_Fill", type="AREA")
fill_data.energy = 95.0
fill_data.size = 1.8
fill_data.color = srgb_to_lin((1.0, 0.86, 0.68))
fill_obj = bpy.data.objects.new("Hero_Fill", fill_data)
scene.collection.objects.link(fill_obj)

# Floating golden dust / firefly motes kept on sides so they never photobomb the hero
rng = random.Random(42)
motes = []
for mid in range(24):
    side = -1.0 if mid % 2 == 0 else 1.0
    mx = side * rng.uniform(1.15, 2.35)
    my = rng.uniform(-12.5, 3.0)
    mz = rng.uniform(0.65, 3.3)
    r = rng.uniform(0.011, 0.020)
    m = add_sphere(f"Mote_{mid}", (mx, my, mz), (r, r, r), MAT_MOTE_GLOW, segs=8, rings=6, outline=False)
    motes.append((m, mx, my, mz, rng.uniform(0, 6.28), rng.uniform(0.6, 1.4)))

# ---------------------------------------------------------------------------
# 5. Import Both Mixamo FBX Animations & Apply 2D Toon Shader + Ink Outlines
# ---------------------------------------------------------------------------
def import_mixamo_char(fbx_path, prefix):
    before = set(bpy.data.objects)
    bpy.ops.import_scene.fbx(filepath=fbx_path)
    added = [o for o in bpy.data.objects if o not in before]
    arm = next(o for o in added if o.type == "ARMATURE")
    meshes = [o for o in added if o.type == "MESH"]
    arm.name = f"{prefix}_Armature"
    for m in meshes:
        m.name = f"{prefix}_{m.name}"
        m.data.materials.clear()
        if "joint" in m.name.lower():
            m.data.materials.append(MAT_HERO_JOINTS)
        else:
            m.data.materials.append(MAT_HERO_SUIT)
        # Smooth shading for clean cel transitions
        for p in m.data.polygons:
            p.use_smooth = True
        # Armature scale is 0.01 (cm), so thickness=0.75 -> 7.5 mm crisp 2D cartoon ink line!
        add_ink_outline(m, MAT_INK, thickness=0.75)
    return arm, meshes

arm_sneak, meshes_sneak = import_mixamo_char(FBX_SNEAK, "Sneak")
arm_pet, meshes_pet = import_mixamo_char(FBX_PET, "Pet")

def set_char_visible(meshes, visible):
    for m in meshes:
        m.hide_render = not visible
        m.hide_viewport = not visible

# ---------------------------------------------------------------------------
# 6. Camera Setup (with Track-To target + smooth DOF)
# ---------------------------------------------------------------------------
cam_data = bpy.data.cameras.new("MainCam")
cam_data.lens = 45.0
cam_data.clip_start = 0.05
cam_data.clip_end = 120.0
cam_data.dof.use_dof = True
cam_data.dof.aperture_fstop = 2.8

cam_obj = bpy.data.objects.new("MainCam", cam_data)
scene.collection.objects.link(cam_obj)
scene.camera = cam_obj

target_empty = bpy.data.objects.new("CamTarget", None)
scene.collection.objects.link(target_empty)
track = cam_obj.constraints.new(type="TRACK_TO")
track.target = target_empty
track.track_axis = "TRACK_NEGATIVE_Z"
track.up_axis = "UP_Y"
cam_data.dof.focus_object = target_empty

# ---------------------------------------------------------------------------
# 7. Deterministic Timeline Evaluator (180 frames = 7.5s @ 24 fps)
#    Shot 1 (1..75):   3 smooth cycles of Sneak Walk (Front-3/4 tracking shot)
#    Shot 2 (76..125): 2 cycles of Sneak Walk (Tighter dramatic 3/4 medium close-up)
#    Shot 3 (126..180): Petting Animal (Frames 65..119, sweeping front-3/4 arc)
# ---------------------------------------------------------------------------
STRIDE_Y = -2.101  # Exact periodic displacement of Sneak Walk.fbx over 25 frames

def get_bone_world(arm, substr):
    for pb in arm.pose.bones:
        if substr.lower() in pb.name.lower():
            return arm.matrix_world @ pb.head
    return arm.location.copy()

def apply_timeline_frame(t_frame):
    # Subtle floating motes motion
    t_sec = (t_frame - 1) / 24.0
    for m, bx, by, bz, ph, spd in motes:
        m.location = (
            bx + 0.08 * math.sin(t_sec * spd + ph),
            by + 0.06 * math.cos(t_sec * spd * 0.8 + ph),
            bz + 0.12 * math.sin(t_sec * spd * 1.1 + ph * 1.7),
        )

    if t_frame <= 75:
        # SHOT 1: Front-3/4 full-body tracking shot (zero foot sliding, real cast shadow)
        set_char_visible(meshes_sneak, True)
        set_char_visible(meshes_pet, False)
        cycle = (t_frame - 1) // 25
        local_f = 1 + ((t_frame - 1) % 25)
        arm_sneak.location = (0.0, STRIDE_Y * cycle, 0.0)
        scene.frame_set(local_f)
        bpy.context.view_layer.update()

        hips = get_bone_world(arm_sneak, "hips")
        head = get_bone_world(arm_sneak, "head")
        # Smooth analytical forward progress so camera glides like a gimbal (no bob jitter)
        prog_y = -0.031 + STRIDE_Y * ((t_frame - 1) / 25.0)
        u = (t_frame - 1) / 74.0

        cam_x = 1.45 - 0.35 * u
        cam_y = prog_y - 2.95 + 0.30 * u
        cam_z = 0.88 + 0.14 * u
        cam_obj.location = (cam_x, cam_y, cam_z)
        target_empty.location = (0.12, prog_y - 0.12, 0.62)
        cam_data.lens = 42.0
        cam_data.dof.aperture_fstop = 3.2

        # Warm fill light slightly in front-right of character
        fill_obj.location = (1.5, prog_y - 2.0, 1.8)
        fill_obj.rotation_euler = Euler((math.radians(65), 0.0, math.radians(-35)), "XYZ")

    elif t_frame <= 125:
        # SHOT 2: Low dramatic front-side 3/4 medium shot keeping full upper body & hands inside 9:16 frame
        set_char_visible(meshes_sneak, True)
        set_char_visible(meshes_pet, False)
        cycle = (t_frame - 1) // 25
        local_f = 1 + ((t_frame - 1) % 25)
        arm_sneak.location = (0.0, STRIDE_Y * cycle, 0.0)
        scene.frame_set(local_f)
        bpy.context.view_layer.update()

        prog_y = -0.031 + STRIDE_Y * ((t_frame - 1) / 25.0)
        u = (t_frame - 76) / 49.0

        cam_x = -1.65 + 0.25 * u
        cam_y = prog_y - 2.35 + 0.10 * u
        cam_z = 0.68 + 0.14 * u
        cam_obj.location = (cam_x, cam_y, cam_z)
        target_empty.location = (0.08, prog_y - 0.15, 0.66)
        cam_data.lens = 44.0
        cam_data.dof.aperture_fstop = 2.6

        fill_obj.location = (-1.6, prog_y - 2.2, 1.9)
        fill_obj.rotation_euler = Euler((math.radians(65), 0.0, math.radians(35)), "XYZ")

    else:
        # SHOT 3: Petting Animal (expressive standing/reaching gesture under warm streetlamp)
        set_char_visible(meshes_sneak, False)
        set_char_visible(meshes_pet, True)
        arm_pet.location = (0.0, -9.8, 0.0)
        local_f = 65 + (t_frame - 126)  # Frames 65..119 (2.3s natural 24fps speed)
        scene.frame_set(local_f)
        bpy.context.view_layer.update()

        u = (t_frame - 126) / 54.0
        # Gentle cinematic arc from right-front toward center-front with full headroom & hands clear of edges
        angle = math.radians(28 - 20 * u)
        dist = 3.15 - 0.25 * u
        cx = math.sin(angle) * dist
        cy = -9.8 - math.cos(angle) * dist
        cz = 1.18 + 0.12 * u
        cam_obj.location = (cx, cy, cz)
        target_empty.location = (-0.16, -10.0, 1.02)
        cam_data.lens = 45.0
        cam_data.dof.aperture_fstop = 2.6

        fill_obj.location = (1.6, -12.1, 2.2)
        fill_obj.rotation_euler = Euler((math.radians(60), 0.0, math.radians(-30)), "XYZ")

# ---------------------------------------------------------------------------
# 8. Render Execution
# ---------------------------------------------------------------------------
if mode == "muestras":
    sample_frames = [20, 98, 155]
    for sf in sample_frames:
        apply_timeline_frame(sf)
        out_path = os.path.join(SAMPLES_DIR, f"muestra_{sf:03d}.jpg")
        scene.render.filepath = out_path
        bpy.ops.render.render(write_still=True)
        print(f"RENDERED SAMPLE: {out_path}")
elif mode == "video":
    total = 180
    for tf in range(1, total + 1):
        apply_timeline_frame(tf)
        out_path = os.path.join(FRAMES_DIR, f"f_{tf:04d}.jpg")
        scene.render.filepath = out_path
        bpy.ops.render.render(write_still=True)
        if tf % 20 == 0 or tf == total:
            print(f"PROGRESS: {tf}/{total}")
else:
    print("Modo desconocido:", mode)
