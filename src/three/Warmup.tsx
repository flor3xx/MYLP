import { useFrame } from "@react-three/fiber"
import { useEffect, useRef } from "react"
import { Mesh, type Material, type Object3D } from "three"

/** Models waiting for their shaders to be warmed, in load order. */
const queue: Object3D[] = []

/** Queues a loaded model's shaders for warm-up. */
export function useWarm(root: Object3D) {
  useEffect(() => {
    if (!queue.includes(root)) queue.push(root)
  }, [root])
}

/**
 * Compiles and links every shader a model will need before it is first seen: hidden parts
 * included, and each opaque material also in its dimmed state (transparent, no depth write,
 * which also needs its own GPU pipeline on ANGLE/Metal). Without it the first focus or the
 * book's first appearance stalls on a phone. One extra draw per frame, never before the first
 * 3D frame, so the phone shows up as soon as it can.
 */
export function Warmup() {
  const frames = useRef(0)
  const step = useRef(0)
  useFrame(({ gl, scene, camera }) => {
    if (++frames.current < 3 || queue.length === 0) return
    const root = queue[0]
    const shown: Object3D[] = []
    const show = (o: Object3D) => {
      if (!o.visible) {
        o.visible = true
        shown.push(o)
      }
    }
    root.traverse(show)
    for (let o = root.parent; o; o = o.parent) show(o)

    const flipped: Material[] = []
    if (step.current === 1) {
      root.traverse((o) => {
        if (!(o instanceof Mesh)) return
        for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
          if (m.transparent) continue
          m.transparent = true
          m.depthWrite = false
          m.needsUpdate = true
          flipped.push(m)
        }
      })
    }
    // A real draw, not compile(): drivers link programs lazily on first use. It lands in the same
    // frame before R3F's own render, so it is never seen.
    gl.render(scene, camera)
    for (const m of flipped) {
      m.transparent = false
      m.depthWrite = true
      m.needsUpdate = true
    }
    for (const o of shown) o.visible = false
    step.current = (step.current + 1) % 2
    if (step.current === 0) queue.shift()
  })
  return null
}
