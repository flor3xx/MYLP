import { useFrame } from "@react-three/fiber"
import { useMemo, useRef } from "react"
import { Box3, Euler, Group, MathUtils, Mesh, Quaternion, Vector3, type Object3D } from "three"
import { sequence, writeCallout } from "../app/sequence"
import { FOCUS_PARTS, focusText } from "../app/timeline"
import { PHONE } from "../data/copy/projects"
import { dim, dimmables, dress, type Dimmable } from "./look"
import { Model, type RigProps } from "./Model"
import { useWarm } from "./Warmup"
import { box, group } from "./parts"
import { rig, toScreen } from "./rig"

// Every part the file may have; missing ones are skipped. Depth order comes from the file itself.
const NAMES = ["back", "board", "battery", "camera", "frame", "screen", "glass"]
const GAP = 0.3

function placeholder() {
  return group(
    ...["back", "board", "battery", "frame", "screen", "glass"].map((name, i) =>
      box(name, [0.72, 1.5, 0.02], [0, 0, (i - 2.5) * 0.025]),
    ),
  )
}

// Hero: upright, turned away a little; exploded: tipped back and turned, a 3/4 view where the layers stack upward.
const EXPLODED = new Quaternion().setFromEuler(new Euler(-0.95, 0.62, 0.12))
const FRONT = new Quaternion()
const euler = new Euler()
const q = new Quaternion()
const facing = new Quaternion()
const p = new Vector3()
const anchor: [number, number] = [0, 0]
let marked = false

/**
 * The front-most vertex of `object` nearest to (x, y) in root space: the dot always sits on the part,
 * even for L-shaped boards whose bounding box is half empty. Runs once per part at setup.
 */
function onSurface(object: Object3D, x: number, y: number) {
  const best = new Vector3()
  let score = Infinity
  object.traverse((o) => {
    if (!(o instanceof Mesh)) return
    const pos = o.geometry.getAttribute("position")
    for (let i = 0; i < pos.count; i++) {
      p.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld)
      // Distance in the face plane, with a small pull toward the front face.
      const d = (p.x - x) ** 2 + (p.y - y) ** 2 - p.z * 0.02
      if (d < score) {
        score = d
        best.copy(p)
      }
    }
  })
  return best
}

type Part = {
  object: Object3D
  rest: Vector3
  offset: number
  topic: number
  /** Callout anchor and center, in the part's own space. */
  dot: Vector3
  center: Vector3
  dims: Dimmable[]
  restQ: Quaternion
  /** Size in the face plane, for the camera to frame it when in focus. */
  width: number
  height: number
}

function PhoneRig({ root }: RigProps) {
  const outer = useRef<Group>(null)
  const parts = useMemo(() => {
    dress(root)
    root.updateMatrixWorld(true)
    const found = NAMES.flatMap((name) => {
      const object = root.getObjectByName(name)
      return object ? [object] : []
    })
    const order = [...found].sort((a, b) => a.position.z - b.position.z)
    return found.map((object): Part => {
      const b = new Box3().setFromObject(object)
      const c = b.getCenter(new Vector3())
      const s = b.getSize(new Vector3())
      return {
        object,
        rest: object.position.clone(),
        offset: (order.indexOf(object) - (order.length - 1) / 2) * GAP,
        topic: FOCUS_PARTS.indexOf(object.name as (typeof FOCUS_PARTS)[number]),
        // Front face, right of center: the side the label sits on.
        // Near the right edge, so the leader to the label column stays short.
        dot: object.worldToLocal(onSurface(object, c.x + s.x * 0.4, c.y + s.y * 0.15)),
        center: object.worldToLocal(c.clone()),
        dims: dimmables(object),
        restQ: object.quaternion.clone(),
        width: s.x,
        height: s.y,
      }
    })
  }, [root])

  useWarm(root)
  useFrame(({ camera, size, clock }) => {
    const g = outer.current
    if (!g) return
    if (!marked) {
      marked = true
      performance.mark("3d-phone")
      // After this frame is on screen, swap the still for the canvas.
      requestAnimationFrame(() => document.querySelector(".seq")?.classList.add("is-live"))
    }
    const f = rig.frame
    let fsum = 0
    for (const w of f.focus) fsum += w

    // Turn toward the viewer through the hero, with a slow idle sway that stops once it comes apart.
    const sway = Math.sin(clock.elapsedTime * 0.45) * 0.05 * (1 - f.tilt)
    q.setFromEuler(euler.set(0.04, -0.55 + 0.4 * f.heroTurn + sway, 0))
    q.slerp(EXPLODED, f.tilt)
    q.slerp(FRONT, f.front)
    g.visible = f.runeOut < 0.99
    g.quaternion.copy(q)
    g.position.set(0, 0.1 * f.recede, -1.4 * f.recede)
    g.updateMatrixWorld()

    rig.focus.set(0, 0, 0)
    rig.focusW = 0
    rig.focusH = 0
    // The part in focus turns to face the viewer: undo the phone's own rotation.
    facing.copy(q).invert()
    for (const part of parts) {
      const w = part.topic >= 0 ? f.focus[part.topic] : 0
      // The focused part slides out toward the label side and a little forward.
      part.object.position.set(
        part.rest.x + 0.85 * w,
        part.rest.y,
        part.rest.z + part.offset * f.explode + 0.15 * w,
      )
      part.object.quaternion.copy(part.restQ)
      if (w > 0) part.object.quaternion.slerp(facing, 0.7 * w)
      const lit = MathUtils.clamp(1 - fsum + w, 0, 1)
      // Parts out of focus disappear entirely: one thing on screen at a time.
      part.object.visible = lit > 0.01
      dim(part.dims, (0.1 + 0.9 * lit + 0.25 * w) * (1 - 0.6 * f.recede) * (1 - 0.9 * f.runeOut))
      if (w > 0) {
        part.object.updateMatrixWorld()
        rig.focus.addScaledVector(part.object.localToWorld(p.copy(part.center)), w)
        rig.focusW += part.width * w
        rig.focusH += part.height * w
      }
    }
    if (fsum > 0.001) {
      rig.focus.divideScalar(fsum)
      rig.focusW /= fsum
      rig.focusH /= fsum
    }
    rig.screen.set(0, 0, 0.07).applyMatrix4(g.matrixWorld)

    // One callout per focused part: dot on the part, label in the side column.
    const W = size.width
    const H = size.height
    for (const part of parts) {
      if (part.topic < 0) continue
      const el = sequence.topics[part.topic]
      if (!el) continue
      const o = focusText(rig.p, part.topic)
      if (o <= 0.01) {
        writeCallout(el, 0, 0, 0, 0, 0)
        continue
      }
      part.object.updateMatrixWorld()
      toScreen(part.object.localToWorld(p.copy(part.dot)), camera, W, H, anchor)
      const [ax, ay] = anchor
      // Like the rune: a short, level leader to a label column at the right of the part.
      if (rig.mobile) writeCallout(el, ax, ay, W * 0.69, MathUtils.clamp(ay, H * 0.12, H * 0.5), o)
      else writeCallout(el, ax, ay, W * 0.6, MathUtils.clamp(ay, H * 0.24, H * 0.58), o)
    }
  })

  return (
    <group ref={outer}>
      <primitive object={root} />
    </group>
  )
}

export default function PhoneScene() {
  return <Model url={PHONE.model} placeholder={placeholder} Rig={PhoneRig} />
}
