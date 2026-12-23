import { useFrame, useThree } from "@react-three/fiber"
import { useEffect, useMemo, useRef } from "react"
import { Box3, Euler, Group, MathUtils, Mesh, Quaternion, Vector3, type Object3D } from "three"
import { sequence, writeCallout } from "../app/sequence"
import { FOCUS_PARTS, focusText } from "../app/timeline"
import { dimmables, dress, light, setStudio, type Dimmable } from "./look"
import { PODIUM, rig, toScreen } from "./rig"
import { loadPages, writeScreen } from "./screen"
import { buildStudio } from "./studio"

/**
 * How the phone comes apart: how far each part travels along the depth axis, and the slice of the
 * explode it moves in. The covers go first, what they were holding follows.
 */
const TRAVEL: Record<string, [distance: number, from: number, to: number]> = {
  glass: [1.02, 0, 0.6],
  screen: [0.7, 0.12, 0.72],
  frame: [0.3, 0.3, 0.85],
  board: [-0.08, 0.4, 1],
  battery: [-0.3, 0.34, 0.94],
  camera: [-0.42, 0.28, 0.9],
  screw: [-0.62, 0.2, 0.8],
  coil: [-0.82, 0.12, 0.72],
  back: [-1.12, 0, 0.6],
}
/** Inside parts are not drawn while the phone is closed. */
const INSIDE = new Set(["board", "battery", "camera", "screw", "coil"])

const euler = new Euler()
const q = new Quaternion()
const undo = new Quaternion()
const pose = new Quaternion()
const goal = new Vector3()
const goalQ = new Quaternion()
const offset = new Vector3()
const p = new Vector3()
const anchor: [number, number] = [0, 0]
const HOME = new Quaternion()

/**
 * The front-most vertex of `object` nearest to (x, y) in root space: the dot always sits on the part,
 * even for the L-shaped board whose bounding box is half empty. Runs once per part at setup.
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
  travel: [number, number, number]
  inside: boolean
  screw: boolean
  topic: number
  /** Callout anchor in the part's own space; center relative to its origin, in the phone's space. */
  dot: Vector3
  center: Vector3
  dims: Dimmable[]
  velocity: Vector3
  /** Heavier parts answer slower: spring frequency, rad/s. */
  pull: number
  width: number
  height: number
}

/** A damped spring step: parts have weight, so a fast scroll makes them trail and settle. */
function spring(position: Vector3, velocity: Vector3, target: Vector3, w: number, dt: number) {
  const n = Math.ceil(dt / 0.008)
  const h = dt / n
  for (let i = 0; i < n; i++) {
    velocity.addScaledVector(p.subVectors(target, position), w * w * h).multiplyScalar(Math.exp(-2 * 0.82 * w * h))
    position.addScaledVector(velocity, h)
  }
}

export default function PhoneScene({ root }: { root: Object3D }) {
  const outer = useRef<Group>(null)
  const gl = useThree((s) => s.gl)
  const parts = useMemo(() => {
    dress(root)
    root.updateMatrixWorld(true)
    return root.children.flatMap((object): Part[] => {
      const key = object.name.split("_")[0]
      const travel = TRAVEL[key]
      if (!travel) return []
      const b = new Box3().setFromObject(object)
      const c = b.getCenter(new Vector3())
      const s = b.getSize(new Vector3())
      return [{
        object,
        rest: object.position.clone(),
        travel,
        inside: INSIDE.has(key),
        screw: key === "screw",
        topic: FOCUS_PARTS.indexOf(key as (typeof FOCUS_PARTS)[number]),
        // Near the right edge, so the leader to the label column stays short.
        dot: object.worldToLocal(onSurface(object, c.x + s.x * 0.4, c.y + s.y * 0.15)),
        center: c.clone().sub(object.position),
        dims: dimmables(object),
        velocity: new Vector3(),
        pull: key === "screw" ? 15 : key === "battery" || key === "frame" ? 9 : 11.5,
        width: s.x,
        height: s.y,
      }]
    })
  }, [root])

  useEffect(() => {
    const studio = buildStudio(gl)
    setStudio(root, studio.texture)
    return () => {
      setStudio(root, null)
      studio.dispose()
    }
  }, [gl, root])

  useFrame(({ camera, size, clock }, delta) => {
    const g = outer.current
    if (!g) return
    const f = rig.frame
    const dt = Math.min(delta, 0.05)
    if (rig.p > 0.2) loadPages(gl)
    writeScreen(f.app, f.scroll)

    // Alive while it waits: a slow sway in the hero, and a slight lean toward the pointer.
    const idle = rig.pinned ? 0 : Math.sin(clock.elapsedTime * 0.5) * 0.045 * Math.max(0, 1 - rig.p * 20)
    const lean = 1 - 0.7 * f.focused
    q.setFromEuler(euler.set(f.pitch + rig.py * 0.05 * lean, f.yaw + idle + rig.px * 0.09 * lean, f.roll))
    g.quaternion.copy(q)
    // With a part on stage the rest of the phone waits behind it, in the dark.
    g.position.set(0.25 * f.focused, 0, -1.5 * f.focused)
    g.updateMatrixWorld()
    undo.copy(q).invert()

    rig.focusW = rig.focusH = 0
    rig.over = null
    const env = (0.3 + 0.7 * rig.power) * (1 + 0.3 * f.explode)
    const glow = MathUtils.smoothstep(rig.power, 0.45, 1)
    for (const part of parts) {
      const { object, travel } = part
      const w = part.topic >= 0 ? f.focus[part.topic] : 0
      const e = MathUtils.smoothstep(f.explode, travel[1], travel[2])
      goal.copy(part.rest)
      goal.z += travel[0] * e
      if (part.screw) goalQ.setFromAxisAngle(p.set(0, 0, 1), -e * 9)
      else goalQ.copy(HOME)
      if (w > 0) {
        // On stage: in front of everything, nearly square to the viewer, turning slowly as you scroll.
        pose.setFromEuler(euler.set(0.06, -0.3 + (part.topic === 0 ? 0.42 : 0.24) * f.drift, 0)).premultiply(undo)
        goalQ.slerp(pose, w)
        p.copy(PODIUM).sub(g.position).applyQuaternion(undo)
        p.sub(offset.copy(part.center).applyQuaternion(goalQ))
        goal.lerp(p, w)
        rig.focusW += part.width * w
        rig.focusH += part.height * w
        if (part.topic === 0) rig.over = object
      }
      if (rig.pinned) {
        object.position.copy(goal)
        object.quaternion.copy(goalQ)
        part.velocity.set(0, 0, 0)
      } else {
        spring(object.position, part.velocity, goal, part.pull, dt)
        object.quaternion.slerp(goalQ, 1 - Math.exp(-10 * dt))
      }
      object.visible = !part.inside || f.explode > 0 || object.position.distanceToSquared(part.rest) > 1e-5
      const lit = MathUtils.lerp(1 + 0.35 * w, rig.dof ? 0.2 : 0.05, MathUtils.clamp(f.focused - w, 0, 1))
      light(part.dims, lit, env, glow)
    }
    if (f.focused > 0.001) {
      rig.focusW /= f.focused
      rig.focusH /= f.focused
    }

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
      if (rig.mobile) writeCallout(el, ax, ay, W * 0.67, MathUtils.clamp(ay, H * 0.16, H * 0.54), o)
      else writeCallout(el, ax, ay, W * 0.6, MathUtils.clamp(ay, H * 0.24, H * 0.56), o)
    }
  })

  return (
    <group ref={outer}>
      <primitive object={root} />
    </group>
  )
}
