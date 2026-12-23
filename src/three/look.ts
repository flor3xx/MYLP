import { AdditiveBlending, BufferAttribute, Color, FrontSide, Mesh, MeshPhysicalMaterial, MeshStandardMaterial, type Object3D, type Texture } from "three"
import { rig } from "./rig"
import { screenMaterial } from "./screen"

/**
 * The GLB carries the materials (colour, grain, baked occlusion). Here only what glTF cannot say:
 * clear glass as pure reflection, coated lenses, the live display, and how much of the studio each
 * surface picks up. Every mesh gets its own material, so parts can go dark one by one.
 */

/** Studio reflection per material, where the default of 1 is not right. */
const STUDIO: Record<string, number> = {
  M_glass: 3.4,
  M_lens: 2,
  M_lens_ring: 2.2,
  M_titanium: 2.6,
  M_plate: 1.1,
  M_shield: 1.3,
  M_steel: 1.5,
  M_gold: 1.6,
  M_copper: 1.8,
  M_back: 2.2,
  M_back_gloss: 1.8,
  M_pcb: 2.4,
  M_chip: 2.2,
  M_battery: 1.6,
  M_battery_label: 1.6,
  M_graphite: 1.8,
  M_screen: 0,
  M_bezel: 0.5,
}

function patch(source: MeshStandardMaterial): MeshStandardMaterial {
  const name = source.name.split("__")[0]
  let m: MeshStandardMaterial
  if (name === "M_glass") {
    // Only the reflections add up over what sits behind: no second render of the scene as with transmission.
    m = new MeshPhysicalMaterial({
      color: "#000000", roughness: 0.02, clearcoat: 1, clearcoatRoughness: 0.02,
      transparent: true, blending: AdditiveBlending, depthWrite: false,
    })
  } else if (name === "M_lens") {
    // Anti-reflective coating: green to violet with the angle.
    m = new MeshPhysicalMaterial({
      color: "#05060f", roughness: 0.04, clearcoat: 1, clearcoatRoughness: 0.02,
      iridescence: 1, iridescenceIOR: 1.9, iridescenceThicknessMinimum: 260, iridescenceThicknessMaximum: 260, specularIntensity: 1,
    })
  } else m = source.clone()
  // Finer frosting than the file: the softboxes draw a visible gradient across the back.
  if (name === "M_back") m.roughness = 0.32
  if (name === "M_flash") {
    m.color.set("#6f6850")
    m.roughness = 0.12
  }
  m.side = FrontSide
  if (name === "M_screen") screenMaterial(m)
  // The small covers over the lenses face the back softbox square on: at full strength they turn to milk.
  m.userData.studio = source.name === "M_glass__back" ? 0.7 : (STUDIO[name] ?? 1)
  return m
}

/** Clones and patches every mesh material once. */
export function dress(root: Object3D) {
  if (root.userData.dressed) return
  root.userData.dressed = true
  root.traverse((o) => {
    if (!(o instanceof Mesh)) return
    // The optimizer drops the display's texture coordinates (no texture in the file): rebuild them flat.
    if (o.material.name.startsWith("M_screen")) {
      const position = o.geometry.getAttribute("position")
      o.geometry.computeBoundingBox()
      const { min, max } = o.geometry.boundingBox!
      const uv = new Float32Array(position.count * 2)
      for (let i = 0; i < position.count; i++) {
        uv[i * 2] = (position.getX(i) - min.x) / (max.x - min.x)
        uv[i * 2 + 1] = (max.y - position.getY(i)) / (max.y - min.y)
      }
      o.geometry.setAttribute("uv", new BufferAttribute(uv, 2))
    }
    o.material = patch(o.material)
    const clear = (o.material as MeshStandardMaterial).transparent
    o.castShadow = o.receiveShadow = !clear
  })
}

/** Lights every surface with the studio. Set on the material: three ignores `envMapIntensity` for `scene.environment`. */
export function setStudio(root: Object3D, env: Texture | null) {
  root.traverse((o) => {
    if (!(o instanceof Mesh)) return
    const m = o.material as MeshStandardMaterial
    m.envMap = env
    m.envMapRotation = rig.studio
    m.needsUpdate = true
  })
}

export type Dimmable = { material: MeshStandardMaterial; color: Color; studio: number; glow: boolean }

export function dimmables(root: Object3D): Dimmable[] {
  const out: Dimmable[] = []
  root.traverse((o) => {
    if (!(o instanceof Mesh)) return
    const material = o.material as MeshStandardMaterial
    out.push({ material, color: material.color.clone(), studio: material.userData.studio, glow: material.emissiveMap !== null })
  })
  return out
}

/** `light` is how lit a part is (1 = fully); `env` scales the studio, `glow` the display. */
export function light(list: Dimmable[], light: number, env: number, glow: number) {
  for (const d of list) {
    d.material.color.copy(d.color).multiplyScalar(light)
    d.material.envMapIntensity = d.studio * light * env
    if (d.glow) d.material.emissiveIntensity = glow * light
  }
}
