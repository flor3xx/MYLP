import { useFrame } from "@react-three/fiber"
import { useMemo, useRef } from "react"
import { MathUtils, Mesh, MeshStandardMaterial, Object3D, Vector3, type Group } from "three"
import { dress } from "./look"
import { Model, type RigProps } from "./Model"
import { box, group, parts } from "./parts"
import {
  CAMERA_DIR,
  callouts,
  footprint,
  layoutFor,
  onScreen,
  place,
  slotOnScreen,
  slotProgress,
  toScreen,
  writeCallouts,
  type Footprint,
} from "./stage"

const PUSH = 0.32
// Top-level shard nodes only: multi-material shards also have `shard_00_1`-style child meshes.
const SHARDS = Array.from({ length: 10 }, (_, i) => `shard_${String(i).padStart(2, "0")}`)
const world = new Vector3()
// Shards on the right of the rune that carry the four callouts, top to bottom.
const LABELED = ["shard_02", "shard_01", "shard_09", "shard_08"]

// Faces the camera, tipped back a little so the shard thickness shows.
const FACING = (() => {
  const o = new Object3D()
  o.lookAt(CAMERA_DIR)
  o.rotateX(-0.42)
  return o.quaternion.clone()
})()

// Shard origins sit at their own centers, so "outward" is the rest position direction.
function placeholder() {
  const core = box("core", [0.4, 0.4, 0.17], [0, 0, 0])
  const shards = Array.from({ length: 10 }, (_, i) => {
    const a = (i / 9) * Math.PI * 2
    const r = i === 0 ? 0 : 0.5
    return box(`shard_${String(i).padStart(2, "0")}`, [0.4, 0.5, 0.25], [Math.cos(a) * r, Math.sin(a) * r, 0])
  })
  return group(core, ...shards)
}

function makeRuneRig(key: string) {
  return function RuneRig({ root }: RigProps) {
    const outer = useRef<Group>(null)
    const { shards, core, glow, labeled } = useMemo(() => {
      dress(root)
      const core = root.getObjectByName("core")
      // The core gets its own material so its glow can follow the scroll.
      const glow = core instanceof Mesh ? (core.material as MeshStandardMaterial).clone() : undefined
      if (core instanceof Mesh && glow) core.material = glow
      const shards = parts(root, SHARDS)
      return { shards, core, glow, labeled: LABELED.map((n) => root.getObjectByName(n)) }
    }, [root])
    const state = useRef({ burst: 0, fp: undefined as Footprint | undefined })

    useFrame(({ camera, size }, delta) => {
      const g = outer.current
      const rect = slotOnScreen(key)
      if (!g || !rect) return
      const s = state.current
      const apply = (amount: number) => {
        for (const { object, rest } of shards) {
          const len = Math.hypot(rest.x, rest.y)
          // shard_00 sits in the middle: it lifts toward the viewer instead.
          if (len < 0.1) object.position.set(rest.x, rest.y + amount * 0.5, rest.z + amount * 1.0)
          else object.position.set(rest.x + (rest.x / len) * PUSH * amount, rest.y + (rest.y / len) * PUSH * amount, rest.z)
        }
      }

      if (!s.fp) {
        apply(1)
        g.position.set(0, 0, 0)
        g.scale.setScalar(1)
        s.fp = footprint(g, camera)
      }

      s.burst = MathUtils.damp(s.burst, MathUtils.smoothstep(slotProgress(key, size), 0.2, 0.45), 8, delta)
      apply(s.burst)
      if (core) core.visible = s.burst > 0.04
      if (glow) glow.emissiveIntensity = 0.4 + s.burst * 1.6

      const layout = layoutFor(size)
      place(g, s.fp, rect, layout.fx, layout.maxW, camera, size)
      g.visible = onScreen(rect, size)
      g.updateMatrixWorld(true)

      const anchors = labeled.map((o) => (o ? toScreen(o.getWorldPosition(world), camera, size) : [0, 0]) as [number, number])
      const opacity = g.visible ? MathUtils.smoothstep(s.burst, 0.4, 0.75) : 0
      writeCallouts(callouts[key] ?? [], anchors, rect.x + rect.w * layout.column, opacity, 30)
    })

    return (
      <group ref={outer}>
        <group quaternion={FACING}>
          <primitive object={root} />
        </group>
      </group>
    )
  }
}

export default function RuneScene({ url, progressKey }: { url: string; progressKey: string }) {
  const Rig = useMemo(() => makeRuneRig(progressKey), [progressKey])
  return <Model url={url} placeholder={placeholder} Rig={Rig} />
}
