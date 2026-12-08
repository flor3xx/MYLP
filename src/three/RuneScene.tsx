import { useFrame } from "@react-three/fiber"
import { useMemo, useRef } from "react"
import { Mesh, MeshStandardMaterial, Vector3, type Group } from "three"
import { sequence, writeColumn } from "../app/sequence"
import { runeText } from "../app/timeline"
import { dress } from "./look"
import { Model, type RigProps } from "./Model"
import { useWarm } from "./Warmup"
import { box, group, parts } from "./parts"
import { RUNE_AT, rig, toScreen } from "./rig"

const PUSH = 0.34
// Top-level shard nodes only: multi-material shards also have `shard_00_1`-style child meshes.
const SHARDS = Array.from({ length: 10 }, (_, i) => `shard_${String(i).padStart(2, "0")}`)
// Shards on the right of the rune that carry the four callouts, top to bottom.
const LABELED = ["shard_02", "shard_01", "shard_09", "shard_08"]
const world = new Vector3()
const anchors: [number, number][] = LABELED.map(() => [0, 0])

const lerp = (a: number, b: number, t: number) => a + (b - a) * t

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

/** Comes out of the phone whole, then shatters around its glowing core. */
function RuneRig({ root }: RigProps) {
  const outer = useRef<Group>(null)
  const { shards, core, glow, labeled } = useMemo(() => {
    dress(root)
    const core = root.getObjectByName("core")
    const glow = core instanceof Mesh && core.material instanceof MeshStandardMaterial ? core.material : undefined
    if (glow) {
      glow.emissive.set("#f2b544")
      glow.color.set("#f2b544")
    }
    return { shards: parts(root, SHARDS), core, glow, labeled: LABELED.map((n) => root.getObjectByName(n)) }
  }, [root])

  useWarm(root)
  useFrame(({ camera, size }) => {
    const g = outer.current
    if (!g) return
    const { runeOut: e, runeBurst: burst } = rig.frame
    g.visible = e > 0.002
    const opacity = g.visible ? runeText(rig.p) : 0
    if (g.visible) {
      const s = rig.screen
      g.position.set(lerp(s.x, RUNE_AT.x, e), lerp(s.y, RUNE_AT.y, e), lerp(s.z, RUNE_AT.z, e))
      g.scale.setScalar(lerp(0.08, 0.9, e))
      // Faces the viewer, turned a little so the shard thickness shows.
      g.rotation.set(-0.22, -0.38 + 0.12 * burst, 0)
      for (const { object, rest } of shards) {
        const len = Math.hypot(rest.x, rest.y)
        // shard_00 sits in the middle: it comes toward the viewer instead.
        if (len < 0.1) object.position.set(rest.x, rest.y + burst * 0.1, rest.z + burst * 0.75)
        else object.position.set(rest.x + (rest.x / len) * PUSH * burst, rest.y + (rest.y / len) * PUSH * burst, rest.z)
      }
      if (core) core.visible = burst > 0.04
      if (glow) glow.emissiveIntensity = 0.3 + burst * 1.1
      g.updateMatrixWorld(true)
      labeled.forEach((o, i) => {
        if (o) toScreen(o.getWorldPosition(world), camera, size.width, size.height, anchors[i])
      })
    }
    const column = size.width * (rig.mobile ? 0.6 : 0.48)
    writeColumn(sequence.rune, anchors, column, opacity, rig.mobile ? 34 : 40)
  })

  return (
    <group ref={outer} visible={false}>
      <primitive object={root} />
    </group>
  )
}

export default function RuneScene({ url }: { url: string }) {
  return <Model url={url} placeholder={placeholder} Rig={RuneRig} />
}
