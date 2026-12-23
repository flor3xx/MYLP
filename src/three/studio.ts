import { CanvasTexture, Color, DoubleSide, Mesh, MeshBasicMaterial, PlaneGeometry, PMREMGenerator, Scene, type WebGLRenderer } from "three"

// The photo studio around the phone: [intensity, color, position, size]. Long thin panels draw the
// bright line along the metal edges, the big ones roll across glass and lenses.
const PANELS: [number, string, [number, number, number], [number, number]][] = [
  [9, "#ffffff", [-4.4, 2.8, 2.6], [1.9, 5]], // key softbox, front left
  [16, "#ffffff", [4.6, 0.6, 1], [0.4, 9]], // edge strip, right
  [13, "#eaf2ff", [-4.8, 0, -1.2], [0.4, 9]], // edge strip, left and behind
  [8, "#ffffff", [0.6, 5, 0.2], [7, 0.8]], // overhead bank
  [0.32, "#dfe9ff", [2, -0.5, 6], [5, 5]], // faint fill behind the viewer
  [7, "#cfe0ff", [3.2, 1.6, -4], [1, 5]], // back strip and softbox, for the turn
  [4, "#ffffff", [-2.6, 3.4, 4.4], [2.6, 1.6]], // high front: slides down the back as it leans
  [3, "#ffffff", [-1, -4.6, 1.5], [5, 0.5]], // low kicker: ports and bottom edge
]

/** Bright middle, soft edges: what a diffuser looks like in a reflection. */
function diffuser() {
  const c = document.createElement("canvas")
  c.width = c.height = 128
  const g = c.getContext("2d")!
  const d = g.createImageData(128, 128)
  const edge = (i: number) => Math.min(1, Math.min(i, 127 - i) / 22) ** 1.5
  for (let y = 0; y < 128; y++)
    for (let x = 0; x < 128; x++) {
      const i = (y * 128 + x) * 4
      d.data[i] = d.data[i + 1] = d.data[i + 2] = 255 * edge(x) * edge(y) * (1 - 0.35 * (y / 127))
      d.data[i + 3] = 255
    }
  g.putImageData(d, 0, 0)
  return new CanvasTexture(c)
}

/** Prefilters the studio into one environment map: no HDR download, no per-frame cost. */
export function buildStudio(gl: WebGLRenderer) {
  const studio = new Scene()
  studio.background = new Color(0.008, 0.011, 0.02)
  const plane = new PlaneGeometry(1, 1)
  const map = diffuser()
  for (const [intensity, color, position, [w, h]] of PANELS) {
    const panel = new Mesh(plane, new MeshBasicMaterial({ map, color: new Color(color).multiplyScalar(intensity), side: DoubleSide }))
    panel.position.set(...position)
    panel.scale.set(w, h, 1)
    panel.lookAt(0, 0, 0)
    studio.add(panel)
  }
  const pmrem = new PMREMGenerator(gl)
  const target = pmrem.fromScene(studio, 0.01)
  pmrem.dispose()
  plane.dispose()
  map.dispose()
  studio.traverse((o) => o instanceof Mesh && (o.material as MeshBasicMaterial).dispose())
  return target
}
