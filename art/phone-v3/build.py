"""Builds the phone (1 unit = 100 mm), bakes one AO map per part, saves phone.blend and exports raw.glb.
Run: blender -b --factory-startup -P build.py -- [--preview]
Axes: X width, Z height, front face toward -Y (glTF export turns that into +Z)."""
import bpy, bmesh, math, os, random, sys
from mathutils import Matrix, Vector

HERE = os.path.dirname(os.path.abspath(__file__))
PREVIEW = "--preview" in sys.argv
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
random.seed(11)
rnd = random.uniform

# ---------------------------------------------------------------- materials
def img(name, data=False):
    i = bpy.data.images.load(f"{HERE}/tex/{name}.png", check_existing=True)
    if data: i.colorspace_settings.name = "Non-Color"
    return i

def mat(name, color, metal=0.0, rough=0.5, tex=None, normal=None, nk=1.0, orm=None, rtex=None, coat=0.0, emit=None):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    b = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
    rgb = [((int(color[i:i+2], 16) / 255 + 0.055) / 1.055) ** 2.4 if int(color[i:i+2], 16) > 10 else int(color[i:i+2], 16) / 255 / 12.92 for i in (1, 3, 5)]
    b.inputs["Base Color"].default_value = (*rgb, 1)
    b.inputs["Metallic"].default_value = metal
    b.inputs["Roughness"].default_value = rough
    if coat:
        b.inputs["Coat Weight"].default_value = coat
        b.inputs["Coat Roughness"].default_value = 0.03
    def T(n, data):
        t = nt.nodes.new("ShaderNodeTexImage"); t.image = img(n, data); return t
    if tex: nt.links.new(T(tex, False).outputs[0], b.inputs["Base Color"])
    if rtex or orm:
        s = nt.nodes.new("ShaderNodeSeparateColor")
        nt.links.new(T(rtex or orm, True).outputs[0], s.inputs[0])
        nt.links.new(s.outputs[1], b.inputs["Roughness"])
    if normal:
        n = nt.nodes.new("ShaderNodeNormalMap"); n.inputs["Strength"].default_value = nk
        nt.links.new(T(normal, True).outputs[0], n.inputs["Color"]); nt.links.new(n.outputs[0], b.inputs["Normal"])
    return m

mat("M_titanium", "#5d5f66", 1, .36, normal="brushed_n", nk=.6, rtex="brushed_r")
mat("M_plate", "#8a8d94", 1, .42, normal="grain", nk=.5)
mat("M_antenna", "#2b2d33", 0, .5)
mat("M_port", "#050608", .2, .5)
mat("M_steel", "#b9bdc4", 1, .28)
mat("M_shield", "#9a9ea6", 1, .38, normal="grain", nk=.35)
mat("M_plastic", "#0c0d10", 0, .55, normal="grain", nk=.6)
mat("M_rubber", "#08090b", 0, .8)
mat("M_glass", "#0a0f16", 0, .03, coat=1)
mat("M_screen", "#05070c", 0, .2)
mat("M_bezel", "#020203", 0, .12)
mat("M_foil", "#a8683c", 1, .4, normal="grain", nk=.8)
mat("M_graphite", "#17181b", .3, .55, normal="grain", nk=1)
mat("M_pcb", "#0b1d1b", 0, .5, tex="pcb_c", normal="pcb_n")
mat("M_pcb_edge", "#6d6a3a", 0, .6)
mat("M_chip", "#15171b", 0, .48, tex="chips")
mat("M_gold", "#d9a751", 1, .28)
mat("M_cap", "#7a5a40", 0, .5)
mat("M_tin", "#c7cacf", 1, .32)
mat("M_battery", "#1a1c20", .1, .5, normal="grain", nk=.7)
mat("M_battery_label", "#16181c", 0, .42, tex="battery")
mat("M_tape", "#0d0e10", 0, .35)
mat("M_flex", "#a8641c", .1, .4, tex="flex")
mat("M_flex_dark", "#121316", .1, .42)
mat("M_copper", "#c9713c", 1, .3)
mat("M_back", "#1b2638", .1, .42, normal="grain", nk=.35)
mat("M_back_gloss", "#1a2536", .1, .12, coat=1)
mat("M_back_inner", "#0a0b0e", 0, .7)
mat("M_lens_ring", "#54565d", 1, .25)
mat("M_barrel", "#060608", .3, .45)
mat("M_lens", "#0a0a18", 0, .03, coat=1)
mat("M_flash", "#e9dfb8", 0, .25)

# ---------------------------------------------------------------- mesh builder
def rr(w, h, r, n=5, e=2.35, cx=0, cz=0):
    """Rounded rectangle, counter-clockwise seen from the front; `e` > 2 gives continuous corners."""
    pts = []
    r = min(r, w / 2 - 1e-5, h / 2 - 1e-5)
    for sx, sz, a0 in ((1, 1, 0), (-1, 1, 1), (-1, -1, 2), (1, -1, 3)):
        for i in range(n + 1):
            a = i / n * math.pi / 2
            c, s = math.cos(a) ** (2 / e) if a < math.pi / 2 - 1e-9 else 0, math.sin(a) ** (2 / e) if a > 0 else 0
            if a0 % 2: c, s = s, c
            pts.append((cx + sx * (w / 2 - r + r * c), cz + sz * (h / 2 - r + r * s)))
    return pts

def round_poly(pts, r, n=5):
    out = []
    for i, p in enumerate(pts):
        a, b, c = Vector(pts[i - 1]), Vector(p), Vector(pts[(i + 1) % len(pts)])
        p0, p1 = b + (a - b).normalized() * r, b + (c - b).normalized() * r
        for k in range(n + 1):
            t = k / n
            out.append(tuple(p0 * (1 - t) ** 2 + b * 2 * t * (1 - t) + p1 * t * t))
    return out

# Micro grain must stay micro: these materials repeat their normal map more often
GRAIN = {"M_plate": 9, "M_shield": 3, "M_plastic": 7, "M_battery": 3, "M_graphite": 2.5, "M_foil": 3, "M_back": 3}

class Part:
    def __init__(self, name, origin=(0, 0, 0)):
        self.name, self.bm, self.mats, self.origin = name, bmesh.new(), [], Vector(origin)
        self.uv = self.bm.loops.layers.uv.new("UVMap")
        self.M = Matrix()

    def mi(self, m):
        if m not in self.mats: self.mats.append(m)
        return self.mats.index(m)

    def add(self, rings, m, caps=(None, None), uvr=None, tile=2.0):
        """Closed loft through `rings` [(points, y)]; `caps` = materials of first/last cap;
        `uvr` = (x0, z0, x1, z1[, u0, v0, u1, v1]) maps the faces to that rectangle, else box projection."""
        bm, M = self.bm, self.M
        vs = [[bm.verts.new(M @ Vector((x, y, z))) for x, z in pts] for pts, y in rings]
        flat = {}
        faces = []
        def face(v, mm):
            f = bm.faces.new(v); f.material_index = self.mi(mm); f.smooth = True; faces.append(f)
        for a, b, (pa, ya), (pb, yb) in zip(vs, vs[1:], rings, rings[1:]):
            n = len(a)
            for i in range(n):
                j = (i + 1) % n
                face((a[i], a[j], b[j], b[i]), m)
        face(vs[0], caps[0] or m); face(vs[-1][::-1], caps[1] or m)
        for ring, (pts, y) in zip(vs, rings):
            for v, (x, z) in zip(ring, pts): flat[v] = Vector((x, y, z))
        bmesh.ops.recalc_face_normals(bm, faces=faces)
        Mi = M.to_3x3().inverted()
        for f in faces:
            ft = tile * GRAIN.get(self.mats[f.material_index], 1)
            nrm = Mi @ f.normal
            k = max(range(3), key=lambda i: abs(nrm[i]))
            for l in f.loops:
                x, y, z = flat[l.vert]
                if uvr:
                    x0, z0, x1, z1, u0, v0, u1, v1 = (*uvr, 0, 0, 1, 1)[:8] if len(uvr) == 4 else uvr
                    u, v = (x - x0) / (x1 - x0), (z - z0) / (z1 - z0)
                    # Read left to right from the side the face looks at.
                    if nrm.y > .5: u = 1 - u
                    l[self.uv].uv = (u0 + u * (u1 - u0), v0 + v * (v1 - v0))
                else:
                    l[self.uv].uv = [((z, y), (x, z), (x, y))[k][i] * ft for i in (0, 1)]

    def slab(self, cx, cz, w, h, y0, y1, m, r=.004, bev=.002, n=3, bn=2, top=None, bottom=None, e=2.0, uvr=None, tile=2.0):
        """Rounded box from y0 (front) to y1 (back). `top` = front cap material, `bottom` = back cap."""
        rings = []
        for i in range(bn + 1):
            a = i / bn * math.pi / 2
            d = bev * (1 - math.sin(a))
            rings.append((rr(w - 2 * d, h - 2 * d, max(r - d, 1e-4), n, e, cx, cz), y0 + bev * (1 - math.cos(a))))
        rings += [(p, y1 - (y - y0)) for p, y in reversed(rings)]
        self.add(rings, m, (top, bottom), uvr, tile)

    def box(self, cx, cz, w, h, y0, y1, m, **k):
        p = [(cx + w / 2, cz + h / 2), (cx - w / 2, cz + h / 2), (cx - w / 2, cz - h / 2), (cx + w / 2, cz - h / 2)]
        self.add([(p, y0), (p, y1)], m, **k)

    def lathe(self, cx, cz, prof, m, seg=40, caps=(None, None), **k):
        self.add([([(cx + r * math.cos(i / seg * 2 * math.pi), cz + r * math.sin(i / seg * 2 * math.pi)) for i in range(seg)], y) for r, y in prof], m, caps, **k)

    def ring(self, cx, cz, prof, m, seg=40):
        """Lathe of a closed profile (no caps): tori, lens rings."""
        bm = self.bm
        vs = [[bm.verts.new(self.M @ Vector((cx + r * math.cos(i / seg * 2 * math.pi), y, cz + r * math.sin(i / seg * 2 * math.pi)))) for i in range(seg)] for r, y in prof]
        fs = []
        for a, b in zip(vs, vs[1:] + vs[:1]):
            for i in range(seg):
                j = (i + 1) % seg
                f = bm.faces.new((a[i], a[j], b[j], b[i])); f.material_index = self.mi(m); f.smooth = True; fs.append(f)
                for l, u in zip(f.loops, ((i, 0), (j, 0), (j, 1), (i, 1))): l[self.uv].uv = (u[0] / seg * 6, u[1])
        bmesh.ops.recalc_face_normals(bm, faces=fs)

    def done(self):
        # A coarse UV grid costs nothing visible and lets meshopt pack these floats well.
        for f in self.bm.faces:
            for l in f.loops: l[self.uv].uv = [round(c * 1024) / 1024 for c in l[self.uv].uv]
        me = bpy.data.meshes.new(self.name)
        bmesh.ops.translate(self.bm, verts=self.bm.verts, vec=-self.origin)
        self.bm.to_mesh(me); self.bm.free()
        for m in self.mats: me.materials.append(bpy.data.materials[m])
        me.set_sharp_from_angle(angle=math.radians(38))
        o = bpy.data.objects.new(self.name, me); o.location = self.origin
        scene.collection.objects.link(o)
        return o

def apply(o, *mods):
    bpy.context.view_layer.objects.active = o
    for x in bpy.context.selected_objects: x.select_set(False)
    o.select_set(True)
    for m in mods: bpy.ops.object.modifier_apply(modifier=m)

W, H, R, D = .725, 1.475, .128, .0415
N = 14

# ---------------------------------------------------------------- frame
f = Part("frame", (0, 0, 0))
def fr(ins, y): return (rr(W - 2 * ins, H - 2 * ins, R - ins, N), y)
edge = [(.0105, .0360), (.0062, .0352), (.0027, .0325), (.0006, .0285), (0, .0235)]
prof = [fr(i, -y) for i, y in edge] + [fr(i, y) for i, y in reversed(edge)]
f.add([fr(.019, -.0245), fr(.019, -.0360)] + prof + [fr(.019, .0360), fr(.019, -.0150)], "M_titanium", ("M_plate", "M_plate"), tile=1.4)
frame = f.done()
# Cut-outs: port, speaker holes, button wells
c = Part("cut")
def bottom(cx, w, h, z0, z1, r): c.slab(cx, 0, w, h, z0, z1, "M_port", r=r, bev=1e-4, n=6, bn=1)
c.M = Matrix(((1, 0, 0, 0), (0, 0, 1, 0), (0, 1, 0, 0), (0, 0, 0, 1)))   # local (x, y, z) -> (x, z, y)
bottom(0, .092, .031, -H / 2 - .02, -H / 2 + .1, .0155)
for s in (-1, 1):
    for i in range(6): c.lathe(s * (.105 + i * .0215), 0, [(.0068, -H / 2 - .02), (.0068, -H / 2 + .03)], "M_port", 14)
    c.lathe(s * .073, 0, [(.0055, -H / 2 - .02), (.0055, -H / 2 + .02)], "M_port", 14)
c.lathe(.12, 0, [(.005, H / 2 - .02), (.005, H / 2 + .02)], "M_port", 12)
BUTTONS = [(1, .16, .175), (-1, .37, .052), (-1, .235, .108), (-1, .105, .108)]
for s, z, L in BUTTONS:
    c.M = Matrix(((0, 1, 0, s * W / 2), (1, 0, 0, 0), (0, 0, 1, 0), (0, 0, 0, 1)))    # local x -> y, y -> x
    c.slab(0, z, .0265, L + .004, -.006, .03, "M_port", r=.0132, bev=1e-4, n=6, bn=1)
cut = c.done()
b = frame.modifiers.new("b", "BOOLEAN"); b.object = cut; b.solver = "EXACT"; b.operation = "DIFFERENCE"
b.use_self = True
apply(frame, "b"); bpy.data.objects.remove(cut)

f = Part("frame_details")
for s, z, L in BUTTONS:
    f.M = Matrix(((0, -s, 0, s * (W / 2 + .0052)), (1, 0, 0, 0), (0, 0, 1, 0), (0, 0, 0, 1)))
    f.slab(0, z, .0225, L, 0, .02, "M_titanium", r=.0112, bev=.0024, n=7, bn=3, tile=1.4)
# Antenna lines: the frame profile swept over a few millimetres, a hair proud of the metal
def antenna(axis, s, at):
    half = (W if axis == "x" else H) / 2
    pts = [(half - i + .00035, y) for i, y in edge] + [(half - i + .00035, -y) for i, y in reversed(edge)]
    pts += [(half - .012, -.036), (half - .012, .036)]
    f.M = Matrix(((s, 0, 0, 0), (0, 0, 1, 0), (0, 1, 0, 0), (0, 0, 0, 1))) if axis == "x" else Matrix(((0, 1, 0, 0), (0, 0, 1, 0), (s, 0, 0, 0), (0, 0, 0, 1)))
    f.add([(pts, at - .0042), (pts, at + .0042)], "M_antenna")
for s in (-1, 1):
    antenna("x", s, .565); antenna("x", s, -.565)
antenna("z", 1, -.215); antenna("z", -1, .235)
f.M = Matrix()
# USB-C tongue
f.M = Matrix(((1, 0, 0, 0), (0, 0, 1, 0), (0, 1, 0, 0), (0, 0, 0, 1)))
f.slab(0, 0, .067, .0075, -H / 2 + .012, -H / 2 + .08, "M_plastic", r=.003, bev=.001)
for i in range(12): f.box(-.0275 + i * .005, .0042, .0026, .0008, -H / 2 + .014, -H / 2 + .05, "M_gold")
f.M = Matrix()
# Midplate, seen from the back: ribs, bosses, graphite sheet, haptic engine, speaker, port board
f.slab(0, .03, .58, .52, -.0152, -.0138, "M_graphite", r=.02, bev=.0004, tile=5)
for x in (-.322, .322):
    for z in (-.5, -.2, .1): f.slab(x, z, .018, .12, -.015, .006, "M_plate", r=.004, bev=.002)
SCREWS = [(-.31, .68), (-.05, .685), (-.31, .27), (.31, .275), (-.31, -.44), (.31, -.44), (-.31, -.67), (.31, -.67)]
for x, z in SCREWS: f.lathe(x, z, [(.017, -.015), (.017, -.004), (.0155, -.003)], "M_plate", 20)
f.slab(.165, -.565, .24, .13, -.013, .024, "M_steel", r=.012, bev=.004, n=4)                 # haptic engine
f.slab(.165, -.565, .2, .09, .024, .0255, "M_shield", r=.008, bev=.0006)
for i in range(3): f.lathe(.105 + i * .06, -.565, [(.006, .0255), (.006, .0268)], "M_plastic", 12)
f.slab(-.165, -.575, .25, .17, -.013, .025, "M_plastic", r=.02, bev=.005, n=4)                # speaker box
f.slab(-.165, -.56, .17, .09, .025, .0262, "M_shield", r=.012, bev=.0006)
for i in range(7):
    for k in range(3): f.lathe(-.225 + i * .02, -.585 + k * .02, [(.004, .0262), (.004, .0266)], "M_port", 8)
f.slab(0, -.695, .3, .05, -.013, -.006, "M_pcb", r=.006, bev=.001, uvr=(-.3, -.75, .3, -.45))
f.slab(0, -.69, .1, .058, -.006, .014, "M_steel", r=.006, bev=.003)
f.slab(.02, -.61, .036, .12, .0262, .0278, "M_flex", r=.004, bev=.0004, tile=6)
# Front of the midplate: display tray with a graphite pad and cable slot
f.slab(0, -.03, .6, 1.12, -.0258, -.0247, "M_graphite", r=.03, bev=.0004, tile=5)
f.slab(0, .61, .3, .035, -.0262, -.0247, "M_port", r=.012, bev=.0004)
for x in (-.29, .29):
    for z in (-.64, .64): f.lathe(x, z, [(.011, -.0268), (.011, -.0247)], "M_steel", 16)
det = f.done()
for x in bpy.context.selected_objects: x.select_set(False)
det.select_set(True); frame.select_set(True); bpy.context.view_layer.objects.active = frame
bpy.ops.object.join()

# ---------------------------------------------------------------- glass and screen
g = Part("glass", (0, -.039, 0))
gl = [(.0118, -.0362), (.0112, -.0385), (.0122, -.0403), (.0150, -.0413), (.0190, -.0415)]
g.add([fr(i, y) for i, y in reversed(gl)], "M_glass")
glass = g.done()

s = Part("screen", (0, -.031, 0))
SW, SH = W - .044, H - .044
sr = lambda ins, y: (rr(SW - 2 * ins, SH - 2 * ins, R - .022 - ins, N), y)
s.add([sr(0, -.0340), sr(0, -.0290)], "M_bezel", ("M_bezel", "M_foil"), tile=3)
AW, AH = SW - .018, SH - .018
s.add([sr(.009, -.0344), sr(.009, -.0341)], "M_screen", uvr=(-AW / 2, -AH / 2, AW / 2, AH / 2))
s.lathe(0, .655, [(.0145, -.0347), (.0145, -.0343)], "M_bezel", 28)
s.lathe(0, .655, [(.0045, -.0351), (.0075, -.0349), (.0085, -.0347)], "M_lens", 24)
# Behind the panel: driver chip, flex tail, foam
s.slab(0, -.05, .56, .92, -.029, -.0276, "M_graphite", r=.02, bev=.0004, tile=5)
s.slab(0, -.625, .46, .07, -.029, -.0272, "M_flex", r=.006, bev=.0004, tile=6)
s.slab(-.03, -.625, .2, .026, -.0272, -.025, "M_chip", r=.002, bev=.0006)
s.slab(.17, -.585, .07, .13, -.0272, -.0262, "M_flex", r=.006, bev=.0003, tile=6)
s.slab(.17, -.525, .085, .024, -.0262, -.0215, "M_plastic", r=.003, bev=.0008)
for i in range(16): s.box(.137 + i * .0044, -.525, .0022, .016, -.0215, -.021, "M_gold")
screen = s.done()

# ---------------------------------------------------------------- board
b = Part("board", (0, .004, .47))
L = [(.335, .245), (.335, .345), (-.02, .345), (-.02, .7), (-.335, .7), (-.335, .245)]
Y0, Y1 = -.001, .007
RECT = (-.34, .235, .34, .235 + .68 / 1.4)
b.add([(round_poly(L, .014), Y0), (round_poly(L, .014), Y1)], "M_pcb_edge", ("M_pcb", "M_pcb"), uvr=RECT)
pcb_rect = (-.323, .257, .323, .688)
inside = lambda x, z, w, h: -.327 < x - w / 2 and x + w / 2 < (.327 if z + h / 2 < .337 else -.028) and z - h / 2 > .253 and z + h / 2 < .692
used = {-1: [], 1: []}
def free(side, x, z, w, h, pad=.003):
    if not inside(x, z, w + pad, h + pad): return False
    return all(abs(x - a) > (w + c) / 2 + pad or abs(z - d) > (h + e) / 2 + pad for a, d, c, e in used[side])
def ys(side, h0, h1): return (Y0 - h1, Y0 - h0) if side < 0 else (Y1 + h0, Y1 + h1)
def chip(side, x, z, w, h, t, tile, base=True):
    used[side].append((x, z, w, h))
    y0, y1 = ys(side, .0, t)
    q = min(w, h)
    u, v = (tile % 4) / 4, 1 - (tile // 4) / 2 - .5
    r = (x - w / 2, z - h / 2, x + w / 2, z + h / 2, u + .004, v + .008, u + .246, v + .492)
    b.slab(x, z, w, h, y0, y1, "M_chip", r=q * .03, bev=.0012, uvr=r)
def shield(side, x, z, w, h, t):
    used[side].append((x, z, w, h))
    y0, y1 = ys(side, 0, t)
    b.slab(x, z, w, h, y0, y1, "M_shield", r=.007, bev=.0025, n=4, bn=3, tile=5)
    fy = (y0 - .0006, y0 + .0002) if side < 0 else (y1 - .0002, y1 + .0006)
    b.slab(x, z, w * .82, h * .82, *fy, "M_shield", r=.005, bev=.0004, tile=5)
    for i in range(int(w / .016)): b.lathe(x - w / 2 + .012 + i * .016, z - h / 2 + .008, [(.0022, fy[0] - .0001), (.0022, fy[1] + .0001)], "M_port", 8)
def conn(side, x, z, w, h, v=False):
    used[side].append((x, z, w, h))
    y0, y1 = ys(side, 0, .0065)
    b.slab(x, z, w, h, y0, y1, "M_plastic", r=.002, bev=.0008)
    fy = (y0 - .0009, y0 + .0005) if side < 0 else (y1 - .0005, y1 + .0009)
    n = int(max(w, h) / .0062) - 1
    for i in range(n):
        for k in (-1, 1):
            p = -max(w, h) / 2 + .0062 * (i + 1)
            if w > h: b.box(x + p, z + k * h * .24, .003, h * .26, *fy, "M_gold")
            else: b.box(x + k * w * .24, z + p, w * .26, .003, *fy, "M_gold")
def pad(side, x, z):
    used[side].append((x, z, .044, .044))
    y0, y1 = ys(side, 0, .0008)
    b.ring(x, z, [(.0095, y0), (.0195, y0), (.0195, y1), (.0095, y1)], "M_gold", 28)
for x, z in SCREWS[:4]: pad(-1, x, z); pad(1, x, z)
# Front (faces the viewer in close-up)
chip(-1, -.205, .545, .152, .152, .0085, 0)
chip(-1, -.075, .565, .078, .112, .0065, 1)
chip(-1, -.255, .405, .098, .078, .0065, 4)
chip(-1, -.15, .41, .064, .064, .0055, 2)
shield(-1, .13, .297, .2, .068, .0085)
chip(-1, -.02, .3, .058, .052, .005, 3)
chip(-1, -.115, .3, .05, .05, .005, 6)
conn(-1, -.185, .655, .11, .021); conn(-1, -.075, .45, .072, .02); conn(-1, -.2, .335, .09, .02); conn(-1, .27, .31, .05, .02)
# Back
shield(1, -.185, .56, .24, .19, .0105); shield(1, -.17, .395, .21, .1, .009); shield(1, .19, .297, .15, .066, .008)
chip(1, .03, .3, .07, .06, .0055, 5); chip(1, -.09, .295, .05, .05, .005, 7)
conn(1, -.19, .312, .1, .021); conn(1, -.055, .64, .024, .07)
for side in (-1, 1):
    # Passives in aligned rows around the chips
    tries = 0; count = 0
    while tries < 1500 and count < 62:
        tries += 1
        v = random.random() < .5; k = random.choice((.0055, .0055, .0072, .01)); n = random.randint(2, 7)
        w1, h1 = (k * 1.9, k) if not v else (k, k * 1.9)
        px, pz = (0, k * 1.55) if not v else (k * 1.55, 0)
        x, z = round(rnd(-.33, .33), 3), round(rnd(.25, .69), 3)
        bw, bh = w1 + px * (n - 1), h1 + pz * (n - 1)
        if not free(side, x, z, bw, bh): continue
        used[side].append((x, z, bw, bh)); count += 1
        m = random.choice(("M_cap", "M_cap", "M_plastic", "M_cap"))
        y0, y1 = ys(side, 0, k * .62); ty = ys(side, 0, k * .66)
        for i in range(n):
            cx, cz = x - bw / 2 + w1 / 2 + px * i, z - bh / 2 + h1 / 2 + pz * i
            if not v:
                b.box(cx, cz, w1 * .56, h1 * .94, y0, y1, m)
                for q in (-1, 1): b.box(cx + q * w1 * .39, cz, w1 * .22, h1, *ty, "M_tin")
            else:
                b.box(cx, cz, w1 * .94, h1 * .56, y0, y1, m)
                for q in (-1, 1): b.box(cx, cz + q * h1 * .39, w1, h1 * .22, *ty, "M_tin")
board = b.done()

# ---------------------------------------------------------------- battery
b = Part("battery", (0, .006, -.13))
BW, BH, BZ = .62, .655, -.13
b.slab(0, BZ, BW, BH, -.012, .025, "M_battery", r=.024, bev=.0085, n=6, bn=5, tile=5)
for y0, y1 in ((-.0126, -.0118), (.0248, .0256)):
    b.slab(0, BZ - .012, BW - .036, BH - .075, y0, y1, "M_battery_label", r=.008, bev=.0003, uvr=(-(BW - .036) / 2, BZ - .012 - (BH - .075) / 2, (BW - .036) / 2, BZ - .012 + (BH - .075) / 2))
b.slab(0, BZ + BH / 2 + .006, BW - .05, .03, -.006, .018, "M_tape", r=.004, bev=.003)
b.slab(.1, BZ + BH / 2 + .008, .17, .022, -.0075, -.0055, "M_pcb", r=.003, bev=.0004, uvr=(-.1, .1, .3, .4))
for i in range(4): b.slab(.05 + i * .034, BZ + BH / 2 + .008, .02, .012, -.0105, -.0075, "M_chip", r=.001, bev=.0005)
b.slab(-.12, BZ + BH / 2 + .048, .05, .09, .004, .0052, "M_flex", r=.004, bev=.0003, tile=6)
b.slab(-.12, BZ + BH / 2 + .092, .072, .024, -.002, .006, "M_plastic", r=.003, bev=.001)
for i in range(9): b.box(-.148 + i * .007, BZ + BH / 2 + .092, .0036, .014, -.0028, -.0018, "M_gold")
for x in (-.17, .17):
    b.slab(x, BZ - BH / 2 - .012, .075, .045, .0225, .0236, "M_tape", r=.012, bev=.0003, n=5)
battery = b.done()

# ---------------------------------------------------------------- charging coil
k = Part("coil", (0, .0295, -.11))
k.slab(0, -.11, .5, .56, .0275, .0285, "M_graphite", r=.05, bev=.0003, n=8, tile=5)
for i in range(13):
    r = .095 + i * .0072
    k.ring(0, -.11, [(r + .0031 * math.cos(a), .0302 + .0020 * math.sin(a)) for a in [j / 6 * 2 * math.pi for j in range(6)]], "M_copper", 72)
for i in range(18):                                                            # magnet ring
    a = i / 18 * 2 * math.pi
    k.M = Matrix.Translation((.216 * math.cos(a), 0, -.11 + .216 * math.sin(a))) @ Matrix.Rotation(-a, 4, "Y")
    k.slab(0, 0, .02, .066, .0285, .0312, "M_steel", r=.003, bev=.0007)
k.M = Matrix()
k.slab(.0, .1, .04, .16, .0285, .0296, "M_flex", r=.004, bev=.0003, tile=6)
k.lathe(0, -.11, [(.062, .0284), (.062, .0298), (.06, .0302)], "M_plastic", 40)
coil = k.done()

# ---------------------------------------------------------------- camera
CX, CZ = .155, .53
LENSES = [(CX + .076, CZ + .078, .056), (CX + .076, CZ - .078, .056), (CX - .076, CZ, .056)]
m = Part("camera", (CX, .014, CZ))
m.slab(CX, CZ, .315, .325, -.006, .004, "M_shield", r=.03, bev=.002, n=5, tile=5)
for x, z, r in LENSES:
    m.slab(x, z, .128, .128, -.01, .017, "M_plastic", r=.012, bev=.003, n=4)
    m.slab(x, z, .112, .112, .017, .019, "M_steel", r=.01, bev=.0008)
    m.lathe(x, z, [(.05, .018), (.05, .026), (.048, .0275), (.041, .0275), (.038, .023), (.03, .0215)], "M_barrel", 40)
    m.lathe(x, z, [(.0295, .0212), (.027, .0232), (.02, .025), (.01, .0259), (.003, .0262)], "M_lens", 36)
    m.slab(x, z, .1, .1, -.0118, -.0098, "M_chip", r=.004, bev=.0005)
for x, z in ((CX - .132, CZ + .138), (CX - .132, CZ - .138), (CX + .138, CZ)): m.lathe(x, z, [(.012, .003), (.012, .0065), (.0105, .0075)], "M_steel", 18)
m.slab(CX - .08, CZ - .12, .06, .05, .004, .011, "M_plastic", r=.005, bev=.001)
m.slab(CX - .09, CZ + .11, .05, .05, .004, .012, "M_steel", r=.004, bev=.001)
m.slab(CX - .1, CZ - .18, .07, .1, -.003, -.0018, "M_flex", r=.004, bev=.0003, tile=6)
m.slab(CX - .1, CZ - .225, .085, .024, -.008, -.002, "M_plastic", r=.003, bev=.0008)
camera = m.done()

# ---------------------------------------------------------------- back
k = Part("back", (0, .039, 0))
k.add([fr(i, -y) for i, y in gl], "M_back", ("M_back_inner", None), tile=6)
isl = lambda ins, y: (rr(.336 - 2 * ins, .336 - 2 * ins, .088 - ins, 12, 2.5, CX, CZ), y)
k.add([isl(-.004, .0412), isl(-.0022, .0419), isl(-.0004, .0436), isl(0, .0465), isl(.0009, .0492), isl(.0034, .0510), isl(.0068, .0516)], "M_back_gloss")
for x, z, r in LENSES:
    k.ring(x, z, [(r, .0512), (r + .0095, .0512), (r + .0095, .0610), (r + .0082, .0634), (r + .0055, .0645), (r + .0010, .0645), (r - .0012, .0635), (r - .002, .0610), (r - .002, .0512)], "M_lens_ring", 64)
    k.lathe(x, z, [(r - .001, .0514), (r - .001, .0517)], "M_barrel", 48)                       # floor of the well
    for a, b0, y in ((r - .002, r - .012, .0600), (r - .012, r - .020, .0575), (r - .020, r - .027, .0553)):   # stepped baffles
        k.ring(x, z, [(a, y), (b0, y), (b0, y - .0022), (a, y - .0022)], "M_barrel", 48)
    k.lathe(x, z, [(r - .0265, .0530), (r - .029, .0545), (r - .036, .0563), (r - .045, .0574), (.004, .0578)], "M_lens", 40)
    k.lathe(x, z, [(r - .0018, .0622), (r - .0018, .0628)], "M_glass", 48)                       # sapphire cover
k.lathe(CX - .076, CZ + .105, [(.0225, .0512), (.0225, .0522), (.0215, .0527)], "M_flash", 32)
k.ring(CX - .076, CZ + .105, [(.0225, .0512), (.0245, .0512), (.0245, .0526), (.0225, .0526)], "M_lens_ring", 40)
k.lathe(CX - .076, CZ - .105, [(.019, .0512), (.019, .0518)], "M_bezel", 32)
k.lathe(CX - .02, CZ + .132, [(.0045, .0512), (.0045, .0518)], "M_port", 14)
back = k.done()

# ---------------------------------------------------------------- screws (one mesh, eight nodes)
p = Part("screw_0")
p.lathe(0, 0, [(.0045, -.022), (.0062, -.019), (.0062, .003)], "M_steel", 12)
for i in range(6): p.ring(0, 0, [(.0058, -.018 + i * .0034), (.0078, -.0168 + i * .0034), (.0058, -.0156 + i * .0034)], "M_steel", 14)
p.lathe(0, 0, [(.013, .003), (.0142, .0036), (.0142, .0072), (.0125, .0086), (.006, .0088)], "M_steel", 24, caps=(None, "M_port"))
for a in (0, 90):
    p.M = Matrix.Rotation(math.radians(a), 4, "Y"); p.slab(0, 0, .0165, .0036, .0080, .0090, "M_port", r=.001, bev=.0002)
s0 = p.done(); screws = []
for i, (x, z) in enumerate(SCREWS):
    o = s0 if i == 0 else bpy.data.objects.new(f"screw_{i}", s0.data)
    if i: scene.collection.objects.link(o)
    o.location = (x, .0085, z); screws.append(o)

PARTS = [frame, glass, screen, board, battery, coil, camera, back]
for o in PARTS + [s0]:
    w = o.modifiers.new("wn", "WEIGHTED_NORMAL"); w.keep_sharp = True; w.weight = 60
    if o is not s0: apply(o, "wn")
    else: o.modifiers.remove(w)
    tris = sum(len(p.vertices) - 2 for p in o.data.polygons)
    print("PART", o.name, "tris", tris, "mats", len(o.data.materials))

# ---------------------------------------------------------------- AO bake
scene.render.engine = "CYCLES"
scene.cycles.samples = 24 if PREVIEW else 128
scene.world = bpy.data.worlds.new("w"); scene.world.light_settings.distance = .09
AO = {"frame": 1024, "board": 768, "camera": 512, "back": 512, "battery": 256, "coil": 512, "screen": 256}
gt = bpy.data.node_groups.new("glTF Material Output", "ShaderNodeTree")
gt.interface.new_socket("Occlusion", in_out="INPUT", socket_type="NodeSocketFloat")
for o in PARTS:
    if o.name not in AO: continue
    me = o.data
    uv = me.uv_layers.new(name="AO"); me.uv_layers.active = uv
    apply(o)
    bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=.002)
    bpy.ops.object.mode_set(mode="OBJECT")
    im = bpy.data.images.new(f"ao_{o.name}", AO[o.name], AO[o.name]); im.colorspace_settings.name = "Non-Color"
    nodes = []
    for i, src in enumerate(list(me.materials)):
        mm = src.copy(); mm.name = f"{src.name}__{o.name}"; me.materials[i] = mm; nt = mm.node_tree
        t = nt.nodes.new("ShaderNodeTexImage"); t.image = im
        u = nt.nodes.new("ShaderNodeUVMap"); u.uv_map = "AO"; nt.links.new(u.outputs[0], t.inputs[0])
        nt.nodes.active = t; t.select = True; nodes.append((nt, t))
    for q in PARTS + screws: q.hide_render = q is not o
    scene.render.bake.margin = 6
    bpy.ops.object.bake(type="AO")
    im.filepath_raw = f"{HERE}/tex/ao_{o.name}.png"; im.file_format = "PNG"; im.save()
    im.source = "FILE"
    for nt, t in nodes:
        sep = nt.nodes.new("ShaderNodeSeparateColor"); nt.links.new(t.outputs[0], sep.inputs[0])
        gn = nt.nodes.new("ShaderNodeGroup"); gn.node_tree = gt; nt.links.new(sep.outputs[0], gn.inputs[0])
    me.uv_layers.active = me.uv_layers["UVMap"]; me.uv_layers["UVMap"].active_render = True
    print("AO", o.name)
for q in PARTS + screws: q.hide_render = False

bpy.ops.wm.save_as_mainfile(filepath=f"{HERE}/phone.blend")
bpy.ops.export_scene.gltf(filepath=f"{HERE}/raw.glb", export_format="GLB", export_apply=False, export_tangents=False, export_yup=True)
print("EXPORTED")
