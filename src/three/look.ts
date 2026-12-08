import {
  AdditiveBlending,
  CanvasTexture,
  MathUtils,
  Color,
  Mesh,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  SRGBColorSpace,
  type Material,
  type Object3D,
} from "three"

/**
 * Realistic look: GLB PBR materials are kept. Only what the file cannot say is patched:
 * an opaque phone glass becomes clear, a blank screen gets a page, the book and the rune
 * get their sites' colors. Each mesh gets its own material so parts can dim one by one.
 */

const GOLD = "#cfab59"
const AMBER = "#f2b544"

function canvasTexture(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) {
  const c = document.createElement("canvas")
  c.width = w
  c.height = h
  draw(c.getContext("2d")!)
  const t = new CanvasTexture(c)
  t.colorSpace = SRGBColorSpace
  t.anisotropy = 4
  return t
}

/** GLB UVs are not flipped. */
function glbTexture(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) {
  const t = canvasTexture(w, h, draw)
  t.flipY = false
  return t
}

/** Draws once now and again when Archivo has loaded, so canvas text never stays in a fallback face. */
function withFonts(t: CanvasTexture, redraw: () => void) {
  document.fonts?.load("700 40px Archivo").then(() => {
    redraw()
    t.needsUpdate = true
  }, () => {})
  return t
}

/** The phone shows a miniature of this very page's hero: nav, capital headline, lead, ink button. */
function screenPage() {
  const c = document.createElement("canvas")
  c.width = 512
  c.height = 1060
  const g = c.getContext("2d")!
  const draw = () => {
    g.fillStyle = "#070b14"
    g.fillRect(0, 0, 512, 1060)
    g.textBaseline = "alphabetic"
    g.fillStyle = "#e8f0ff"
    g.font = "500 17px Archivo, system-ui, sans-serif"
    g.fillText("Nicolò Florean", 30, 92)
    g.fillStyle = "#8c9ab3"
    g.textAlign = "right"
    g.fillText("IT / EN", 482, 92)
    g.textAlign = "left"
    // Condensed capitals, like the page headline: canvas ignores the wdth axis, so squeeze by scale.
    g.save()
    g.scale(0.7, 1)
    g.fillStyle = "#e8f0ff"
    g.font = "700 82px Archivo, sans-serif"
    ;["IL TUO SITO,", "SMONTATO E", "COSTRUITO", "MEGLIO."].forEach((line, i) => g.fillText(line, 28 / 0.7, 220 + i * 78))
    g.restore()
    g.fillStyle = "#8c9ab3"
    g.font = "400 19px Archivo, system-ui, sans-serif"
    g.fillText("Sono Nicolò Florean, sviluppatore.", 30, 800)
    g.fillText("Siti, web app e 3D per il telefono.", 30, 828)
    g.fillStyle = "#e8f0ff"
    g.beginPath()
    g.roundRect(30, 870, 210, 54, 5)
    g.fill()
    g.fillStyle = "#070b14"
    g.font = "600 19px Archivo, system-ui, sans-serif"
    g.fillText("Scrivimi una mail", 52, 904)
  }
  draw()
  const t = new CanvasTexture(c)
  t.colorSpace = SRGBColorSpace
  t.anisotropy = 8
  t.flipY = false
  return withFonts(t, draw)
}

/** Dark battery label with small grey print. */
const batteryLabel = () =>
  glbTexture(512, 512, (g) => {
    g.fillStyle = "#20252e"
    g.fillRect(0, 0, 512, 512)
    g.fillStyle = "#8c9ab3"
    g.font = "500 22px Archivo, system-ui, sans-serif"
    g.fillText("Li-ion polymer", 40, 90)
    g.font = "400 16px Archivo, system-ui, sans-serif"
    g.fillText("3.87 V", 40, 124)
    g.fillRect(40, 150, 160, 1)
  })

/** Gold title and a thin gold frame on the black cover, like the site's header. */
const coverArt = () =>
  canvasTexture(512, 716, (g) => {
    g.fillStyle = "#0c0a09"
    g.fillRect(0, 0, 512, 716)
    g.strokeStyle = GOLD
    g.lineWidth = 3
    g.strokeRect(28, 28, 456, 660)
    g.fillStyle = GOLD
    g.textAlign = "center"
    g.font = "italic 600 52px Georgia, 'Times New Roman', serif"
    g.fillText("Inchiostro", 256, 300)
    g.font = "italic 400 34px Georgia, 'Times New Roman', serif"
    g.fillText("e", 256, 350)
    g.font = "italic 600 52px Georgia, 'Times New Roman', serif"
    g.fillText("Anima", 256, 410)
    g.font = "400 22px Georgia, 'Times New Roman', serif"
    g.fillText("Lucio Mior", 256, 600)
  })

/** A page of verse: a title and short ragged lines. */
const verseArt = () =>
  canvasTexture(256, 358, (g) => {
    g.fillStyle = "#ede8de"
    g.fillRect(0, 0, 256, 358)
    g.fillStyle = "#3a332b"
    g.fillRect(40, 48, 110, 9)
    g.fillStyle = "#8a8174"
    const widths = [150, 120, 170, 96, 0, 140, 160, 110, 130, 0, 150, 90, 120]
    widths.forEach((w, i) => w && g.fillRect(40, 84 + i * 18, w, 4))
  })

const plane = (w: number, h: number, material: Material) => new Mesh(new PlaneGeometry(w, h), material)

function patch(material: Material, mesh: Mesh): Material {
  const m = material.clone()
  const name = material.name.toLowerCase()
  if (!(m instanceof MeshStandardMaterial)) return m

  if (name.includes("glass")) {
    // Clear cover glass: mostly reflections, the screen shows through. Plain alpha instead of
    // transmission, which would cost a second render of the scene every frame.
    // Additive: only the reflections and a faint cool tint add up over whatever sits behind,
    // so the glass shows its bevel and streaks without greying the screen.
    return new MeshPhysicalMaterial({
      name: m.name,
      color: "#1c2a3a",
      roughness: 0.03,
      metalness: 0,
      clearcoat: 1,
      clearcoatRoughness: 0.02,
      transparent: true,
      blending: AdditiveBlending,
      depthWrite: false,
      envMapIntensity: 4,
    })
  }
  if (m instanceof MeshPhysicalMaterial && m.transmission > 0) m.transmission = 0
  if (name === "m_battery_label") {
    m.map = batteryLabel()
    m.color.set("#ffffff")
    m.roughness = 0.6
  }
  // Near-black pouch reads as a hole once it faces the camera: lift it to dark slate.
  if (name === "m_battery") m.color.set("#2a303a")
  if (name === "m_lens") m.envMapIntensity = 0.35
  if (name.includes("screen") && !m.map && !m.emissiveMap) {
    m.emissiveMap = screenPage()
    m.emissive = new Color("#ffffff")
    m.emissiveIntensity = 0.85
    m.color.set("#05070c")
    m.roughness = 0.2
    // Facing the camera in focus, a mirror coat would reflect the softbox over the whole page.
    m.envMapIntensity = 0.25
    if (m instanceof MeshPhysicalMaterial) {
      m.clearcoat = 0
      m.specularIntensity = 0.12
    }
  }
  if (name === "m_frame") {
    // Brushed metal: bright, but never a white blowout under the key light.
    m.roughness = Math.max(m.roughness, 0.45)
    m.envMapIntensity = 0.6
  }
  if (name === "m_shield") {
    // Satin grey instead of a mirror: reads as a part, not a white card.
    m.color.set("#646b78")
    m.metalness = 0.5
    m.roughness = 0.5
    m.envMapIntensity = 0.6
  }
  if (name === "m_cover") {
    m.color.set("#0c0a09")
    m.roughness = 0.7
    m.envMapIntensity = 0.25
  }
  if (name === "m_paper") {
    m.color.set("#ede8de")
    m.roughness = 0.9
  }
  if (name === "m_stone") m.color.set("#3a2d52")
  if (name === "m_stone_inner") m.color.set("#17111f")
  if (name === "m_rune_emissive") {
    m.emissive.set(AMBER)
    m.emissiveIntensity = 0.6
  }
  if (mesh.name === "spine") m.color.set("#0c0a09")
  return m
}

/** Clones and patches every mesh material once. Idempotent. */
export function dress(root: Object3D) {
  if (root.userData.dressed) return
  root.userData.dressed = true
  const meshes: Mesh[] = []
  root.traverse((o) => {
    if (o instanceof Mesh) meshes.push(o)
  })
  for (const mesh of meshes) {
    mesh.material = Array.isArray(mesh.material) ? mesh.material.map((m) => patch(m, mesh)) : patch(mesh.material, mesh)
  }
  // Book art sits just above the faces it decorates (origins on the spine, x 0..1).
  const cover = root.getObjectByName("cover_front")
  if (cover) {
    const art = plane(0.98, 1.37, new MeshStandardMaterial({ map: coverArt(), roughness: 0.55, metalness: 0.15 }))
    art.position.set(0.5, 0, 0.0158)
    cover.add(art)
  }
  const page = root.getObjectByName("pages_4")
  if (page) {
    const art = plane(0.9, 1.26, new MeshStandardMaterial({ map: verseArt(), roughness: 0.95 }))
    art.position.set(0.49, 0, 0.0152)
    page.add(art)
  }
}

type Base = { color: Color; emissive: number; env: number; opacity: number; transparent: boolean; depthWrite: boolean }
export type Dimmable = { material: MeshStandardMaterial; base: Base; last: number }

/** Every standard material under `root`, with its authored values remembered so `dim` can scale them. */
export function dimmables(root: Object3D): Dimmable[] {
  const out: Dimmable[] = []
  root.traverse((o) => {
    if (!(o instanceof Mesh)) return
    for (const material of Array.isArray(o.material) ? o.material : [o.material]) {
      if (!(material instanceof MeshStandardMaterial)) continue
      out.push({
        material,
        base: {
          color: material.color.clone(),
          emissive: material.emissiveIntensity,
          env: material.envMapIntensity,
          opacity: material.opacity,
          transparent: material.transparent,
          depthWrite: material.depthWrite,
        },
        last: 1,
      })
    }
  })
  return out
}

/** `light` 1 = as authored, above 1 = brighter, below = darker and see-through. Writes only on change. */
export function dim(list: Dimmable[], light: number) {
  if (Math.abs(light - 1) < 0.005) light = 1
  for (const d of list) {
    if (d.last === light || (light < 1 && Math.abs(d.last - light) < 0.002)) continue
    d.last = light
    const { material: m, base } = d
    m.color.copy(base.color).multiplyScalar(light)
    m.emissiveIntensity = base.emissive * light
    m.envMapIntensity = base.env * light
    const see = light < 0.995
    // Dimmed parts nearly vanish, so only the part in focus reads.
    m.opacity = base.opacity * (see ? MathUtils.clamp((light - 0.1) / 0.9, 0, 1) ** 1.2 : 1)
    const transparent = base.transparent || see
    // `transparent` picks the shader variant (OPAQUE define): switching needs a program swap, cached after the first.
    if (m.transparent !== transparent) {
      m.transparent = transparent
      m.needsUpdate = true
    }
    m.depthWrite = base.depthWrite && !see
  }
}
