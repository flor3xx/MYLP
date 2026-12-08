import { useFrame } from "@react-three/fiber"
import { useEffect, useRef } from "react"
import { Mesh, type Material, type Object3D } from "three"
import { rig } from "./rig"

/** Counts a rig as loaded for the shader warm-up. */
export function useReady() {
  useEffect(() => {
    rig.ready++
    return () => {
      rig.ready--
    }
  }, [])
}

/**
 * Once the phone, book and rune are in, compiles and links every shader the sequence will need:
 * hidden objects included, and each opaque material also in its transparent (dimmed) variant.
 * Without it the first focus or the book's first appearance stalls ~1s on a phone.
 */
export function Warmup() {
  const done = useRef(false)
  useFrame(({ gl, scene, camera }) => {
    if (done.current || rig.ready < 3) return
    done.current = true
    const t0 = performance.now()
    const hidden: Object3D[] = []
    scene.traverse((o) => {
      if (!o.visible) {
        hidden.push(o)
        o.visible = true
      }
    })
    // A real draw, not just compile(): drivers link programs lazily on first use. Both draws land
    // in the same frame before R3F's own render, so they are never seen.
    gl.render(scene, camera)
    const flipped: Material[] = []
    scene.traverse((o) => {
      if (!(o instanceof Mesh)) return
      for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
        if (m.transparent) continue
        // Same state as `dim()`: ANGLE/Metal also build a pipeline per blend + depth-write state.
        m.transparent = true
        m.depthWrite = false
        m.needsUpdate = true
        flipped.push(m)
      }
    })
    gl.render(scene, camera)
    for (const m of flipped) {
      m.transparent = false
      m.depthWrite = true
      m.needsUpdate = true
    }
    for (const o of hidden) o.visible = false
    if (import.meta.env.DEV) console.info(`[warmup] ${flipped.length} materials, ${Math.round(performance.now() - t0)}ms`)
  })
  return null
}
