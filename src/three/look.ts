import {
  CanvasTexture,
  EdgesGeometry,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  SRGBColorSpace,
  type Material,
  type Object3D,
} from "three"

const INK = "#e8f0ff"
const TRACE = "#3a4c6b"
const GOLD = "#cfab59"
const AMBER = "#f2b544"

const matte = (color: string) => new MeshStandardMaterial({ color, roughness: 0.8, metalness: 0 })
const line = (color: string, opacity = 1) => new LineBasicMaterial({ color, transparent: opacity < 1, opacity })

/** Dark phone screen: a few lighter interface blocks and one cyan bar, no gradient. */
function screenTexture() {
  const c = document.createElement("canvas")
  c.width = 256
  c.height = 512
  const g = c.getContext("2d")!
  g.fillStyle = "#0e1626"
  g.fillRect(0, 0, 256, 512)
  g.fillStyle = "#1d2a42"
  g.fillRect(24, 40, 208, 120)
  g.fillRect(24, 180, 98, 98)
  g.fillRect(134, 180, 98, 98)
  g.fillStyle = "#2a3a55"
  for (let i = 0; i < 4; i++) g.fillRect(24, 312 + i * 26, i % 2 ? 140 : 190, 10)
  g.fillStyle = "#5ce1e6"
  g.fillRect(24, 430, 130, 30)
  const t = new CanvasTexture(c)
  t.colorSpace = SRGBColorSpace
  t.flipY = false
  t.anisotropy = 4
  return t
}

type Look = { material: Material; edges?: LineBasicMaterial }

let looks: Record<string, Look> | undefined

// Built lazily so the canvas texture is only made inside the 3D chunk at runtime.
function getLooks(): Record<string, Look> {
  looks ??= {
    // Phone
    M_glass: {
      material: new MeshStandardMaterial({ color: INK, roughness: 0.2, transparent: true, opacity: 0.08, depthWrite: false }),
      edges: line(INK, 0.5),
    },
    M_screen: { material: new MeshBasicMaterial({ map: screenTexture() }), edges: line(TRACE) },
    M_pcb: { material: matte("#0e1626"), edges: line(TRACE) },
    M_chip: { material: matte("#1d2a42"), edges: line(TRACE) },
    M_battery: { material: matte("#0e1626"), edges: line(TRACE) },
    M_metal: { material: matte("#0b1220"), edges: line(TRACE) },
    M_back: { material: matte("#0a101c"), edges: line(TRACE) },
    M_lens: { material: matte("#1d2a42"), edges: line(TRACE) },
    // Lucio Mior book
    M_cover: { material: matte("#0c0a09"), edges: line(GOLD) },
    M_paper: { material: matte("#ede8de"), edges: line("#9c9384") },
    // Arcanorda rune
    M_stone: { material: matte("#2c2240"), edges: line(AMBER, 0.85) },
    M_stone_inner: { material: matte("#17111f") },
    M_rune_emissive: {
      material: new MeshStandardMaterial({ color: AMBER, emissive: AMBER, emissiveIntensity: 1, roughness: 0.6 }),
    },
  }
  return looks
}

/** Gives every mesh the night-drawing material for its GLB material name plus thin outline edges. Idempotent. */
export function dress(root: Object3D) {
  if (root.userData.dressed) return
  root.userData.dressed = true
  const table = getLooks()
  const meshes: Mesh[] = []
  root.traverse((o) => {
    if (o instanceof Mesh) meshes.push(o)
  })
  for (const mesh of meshes) {
    const name = (mesh.material as Material).name
    const look = table[name] ?? { material: matte("#0e1626"), edges: line(TRACE) }
    mesh.material = look.material
    if (look.edges) {
      const edges = new LineSegments(new EdgesGeometry(mesh.geometry, 20), look.edges)
      edges.raycast = () => {}
      mesh.add(edges)
    }
  }
}

/** A flat unlit plate glued on top of a part (the cover title bar and the like). */
export function plate(w: number, h: number, color: string) {
  return new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color }))
}
