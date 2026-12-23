import { CanvasTexture, SRGBColorSpace, TextureLoader, type MeshStandardMaterial, type Texture, type WebGLRenderer } from "three"
import { projects } from "../data/copy/projects"

/** Visible part of the display, height over width: matches the active area in art/phone-v3/build.py. */
const ASPECT = 1.413 / 0.663

function setup(t: Texture) {
  t.colorSpace = SRGBColorSpace
  t.anisotropy = 8
  t.flipY = false
  return t
}

/** The phone shows a miniature of this very page's hero: nav, capital headline, lead, ink button. */
function heroPage() {
  const c = document.createElement("canvas")
  c.width = 780
  c.height = Math.round(780 * ASPECT)
  const g = c.getContext("2d")!
  g.scale(780 / 512, 780 / 512)
  const draw = () => {
    g.fillStyle = "#070b14"
    g.fillRect(0, 0, 512, 1100)
    g.textBaseline = "alphabetic"
    g.fillStyle = "#e8f0ff"
    g.font = "500 17px Archivo, system-ui, sans-serif"
    g.fillText("Nicolò Florean", 30, 108)
    g.fillStyle = "#8c9ab3"
    g.textAlign = "right"
    g.fillText("IT / EN", 482, 108)
    g.textAlign = "left"
    // Condensed capitals, like the page headline: canvas ignores the wdth axis, so squeeze by scale.
    g.save()
    g.scale(0.7, 1)
    g.fillStyle = "#e8f0ff"
    g.font = "700 86px Archivo, sans-serif"
    ;["IL TUO SITO,", "SMONTATO E", "COSTRUITO", "MEGLIO."].forEach((line, i) => g.fillText(line, 28 / 0.7, 246 + i * 82))
    g.restore()
    g.fillStyle = "#8c9ab3"
    g.font = "400 19px Archivo, system-ui, sans-serif"
    g.fillText("Sono Nicolò, sviluppatore.", 30, 830)
    g.fillText("Siti, web app e 3D per il tuo telefono.", 30, 858)
    g.fillStyle = "#e8f0ff"
    g.beginPath()
    g.roundRect(30, 900, 210, 54, 5)
    g.fill()
    g.fillStyle = "#070b14"
    g.font = "600 19px Archivo, system-ui, sans-serif"
    g.fillText("Mandami due righe", 52, 934)
  }
  draw()
  const t = setup(new CanvasTexture(c))
  // Again once Archivo has loaded, so the text never stays in a fallback face.
  document.fonts?.load("700 40px Archivo").then(() => {
    draw()
    t.needsUpdate = true
  }, () => {})
  return t
}

const uniforms = {
  /** The two pages on screen: `a` above, `b` sliding in from below by `slide`. */
  a: { value: null as Texture | null },
  b: { value: null as Texture | null },
  /** Top edge and height of the visible slice of each page, in texture space. */
  sliceA: { value: [0, 1] },
  sliceB: { value: [0, 1] },
  slide: { value: 0 },
}

const pages: (Texture | undefined)[] = []
let loading = false

/** Fetches the two captures and uploads them one at a time, well before they are seen. */
export function loadPages(gl: WebGLRenderer) {
  if (loading) return
  loading = true
  const loader = new TextureLoader()
  projects.it.items.forEach((project, i) =>
    // A missing capture leaves this page's hero on the phone: the text beside it still tells the story.
    loader.loadAsync(project.screen).then(
      (t) => {
        pages[i + 1] = setup(t)
        setTimeout(() => gl.initTexture(t), i * 120)
      },
      () => {},
    ),
  )
}

/** Turns the display into a lit page: emissive only, so it reads the same in any light. */
export function screenMaterial(m: MeshStandardMaterial) {
  pages[0] = heroPage()
  uniforms.a.value = uniforms.b.value = pages[0]
  m.emissive.set("#ffffff")
  m.emissiveMap = pages[0]
  // A black metal reflects nothing: the gloss is the cover glass's job.
  m.color.set("#000000")
  m.metalness = 1
  m.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, {
      pageA: uniforms.a, pageB: uniforms.b, sliceA: uniforms.sliceA, sliceB: uniforms.sliceB, slide: uniforms.slide,
    })
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nuniform sampler2D pageA, pageB; uniform vec2 sliceA, sliceB; uniform float slide;")
      .replace(
        "#include <emissivemap_fragment>",
        /* glsl */ `
        float down = vEmissiveMapUv.y + slide;
        vec2 uvA = vec2(vEmissiveMapUv.x, sliceA.x + min(down, 1.0) * sliceA.y);
        vec2 uvB = vec2(vEmissiveMapUv.x, sliceB.x + max(down - 1.0, 0.0) * sliceB.y);
        // Explicit gradients: the page edge must not pick a tiny mip where the two meet.
        vec2 dx = dFdx(vEmissiveMapUv), dy = dFdy(vEmissiveMapUv);
        vec3 page = down < 1.0
          ? textureGrad(pageA, uvA, dx * vec2(1.0, sliceA.y), dy * vec2(1.0, sliceA.y)).rgb
          : textureGrad(pageB, uvB, dx * vec2(1.0, sliceB.y), dy * vec2(1.0, sliceB.y)).rgb;
        totalEmissiveRadiance *= page;`,
      )
  }
}

function slice(page: number, scroll: number, out: number[]) {
  const image = pages[page]?.image as { width: number; height: number } | undefined
  const view = image ? Math.min(1, (image.width * ASPECT) / image.height) : 1
  out[0] = (1 - view) * scroll
  out[1] = view
}

/** `app`: 0 this page, 1 and 2 the projects, fractions slide from one to the next. */
export function writeScreen(app: number, scroll: readonly [number, number]) {
  const from = Math.min(2, Math.floor(app))
  const to = Math.min(2, from + 1)
  const scrollOf = (i: number) => (i === 0 ? 0 : scroll[i - 1])
  uniforms.a.value = pages[from] ?? pages[0]!
  uniforms.b.value = pages[to] ?? pages[0]!
  slice(from, scrollOf(from), uniforms.sliceA.value)
  slice(to, scrollOf(to), uniforms.sliceB.value)
  uniforms.slide.value = app - from
}
