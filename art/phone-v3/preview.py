"""Cycles previews of phone.blend: blender -b phone.blend -P preview.py -- OUTDIR [name ...]"""
import bpy, math, sys
from mathutils import Vector, Euler
a = sys.argv[sys.argv.index("--") + 1:]; out, only = a[0], a[1:]
sc = bpy.context.scene; sc.render.engine = "CYCLES"; sc.cycles.samples = 20; sc.cycles.use_denoising = True
sc.render.resolution_x = sc.render.resolution_y = 800
sc.view_settings.view_transform = "AgX"
w = sc.world; w.use_nodes = True
bg = next(n for n in w.node_tree.nodes if n.type == "BACKGROUND"); bg.inputs[0].default_value = (.004, .006, .012, 1)
def area(loc, size, e, col=(1, 1, 1)):
    l = bpy.data.lights.new("a", "AREA"); l.shape = "RECTANGLE"; l.size, l.size_y = size; l.energy = e; l.color = col
    o = bpy.data.objects.new("a", l); o.location = loc; o.rotation_euler = (-Vector(loc)).to_track_quat("-Z", "Y").to_euler(); sc.collection.objects.link(o)
for s in (-1, 1):
    area((-2.5, s * 3, 2.5), (2.5, 2.5), 90); area((3, s * 1.5, 0), (.3, 5), 60); area((-3.2, s * .6, 0), (.3, 5), 50)
area((0, 0, 4), (4, .6), 60)
bpy.data.materials["M_screen__screen"].node_tree.nodes
cam = bpy.data.objects.new("c", bpy.data.cameras.new("c")); sc.collection.objects.link(cam); sc.camera = cam; cam.data.lens = 85
def shot(name, pos, tgt=(0, 0, 0), lens=85, only_part=None, ex=0):
    if only and name not in only: return
    order = {"glass": -4, "screen": -2.8, "frame": -1, "board": .4, "battery": 1, "camera": 1.6, "coil": 2.6, "back": 4}
    for o in sc.objects:
        if o.type != "MESH": continue
        if "home" not in o: o["home"] = o.location[:]
        o.location = o["home"]; o.location.y += ex * order.get(o.name, 3.3)
        o.hide_render = bool(only_part) and not o.name.startswith(only_part)
    cam.location = pos; cam.data.lens = lens
    cam.rotation_euler = (Vector(tgt) - Vector(pos)).to_track_quat("-Z", "Y").to_euler()
    sc.render.filepath = f"{out}/{name}.png"; bpy.ops.render.render(write_still=True)
shot("front", (-1.9, -4.2, .5)); shot("back", (1.9, 4.2, .6)); shot("lens", (.75, 1.3, .95), (.15, .04, .5))
shot("bottom", (.5, -1.2, -1.5), (0, 0, -.68)); shot("exploded", (-4.6, -4, 1.6), ex=.22, lens=70)
shot("board", (-.25, -1.7, .6), (0, 0, .47), only_part="board"); shot("inside", (.8, 3.2, .3), (0, 0, -.1), only_part="frame")
shot("camera", (.5, 1.2, .8), (.155, .01, .53), only_part="camera"); shot("coil", (.6, 2, .1), (0, 0, -.1), only_part="coil"); shot("battery", (-.5, -2.3, .1), (0, 0, -.1), only_part="battery")
