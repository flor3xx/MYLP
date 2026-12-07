import { useFrame } from "@react-three/fiber"
import { useMemo } from "react"
import { MathUtils, Mesh, MeshStandardMaterial } from "three"
import { sectionProgress } from "../app/scroll"
import { Model, type RigProps } from "./Model"
import { box, group, partsByPrefix } from "./parts"

const PUSH = 1.2

// Shard origins sit at their own centers, so "outward" is just the rest position direction.
function placeholder() {
  const core = box("core", [0.5, 0.5, 0.5], [0, 0, 0], "#30304a")
  ;(core.material as MeshStandardMaterial).emissive.set("#7a6cff")
  const shards = Array.from({ length: 8 }, (_, i) => {
    const a = (i / 8) * Math.PI * 2
    return box(`shard_${String(i).padStart(2, "0")}`, [0.3, 0.6, 0.15], [Math.cos(a) * 0.55, Math.sin(a) * 0.55, 0], "#77778a")
  })
  return group(core, ...shards)
}

function emissiveOf(root: RigProps["root"]) {
  const core = root.getObjectByName("core")
  const material = core instanceof Mesh ? core.material : undefined
  return material instanceof MeshStandardMaterial ? material : undefined
}

function makeRuneRig(key: string) {
  return function RuneRig({ root }: RigProps) {
    const shards = useMemo(() => partsByPrefix(root, "shard_"), [root])
    const core = useMemo(() => emissiveOf(root), [root])

    useFrame(({ clock }) => {
      const burst = MathUtils.smoothstep(sectionProgress[key] ?? 0, 0.25, 0.6)
      for (const { object, rest } of shards) {
        const length = rest.length()
        if (length > 0) object.position.copy(rest).multiplyScalar(1 + (burst * PUSH) / length)
      }
      if (core) core.emissiveIntensity = 0.6 + burst * 1.4 + Math.sin(clock.elapsedTime * 2.4) * 0.35
      root.rotation.z = burst * 0.4
    })

    return <primitive object={root} />
  }
}

export default function RuneScene({ url, progressKey }: { url: string; progressKey: string }) {
  const Rig = useMemo(() => makeRuneRig(progressKey), [progressKey])
  return <Model url={url} placeholder={placeholder} Rig={Rig} />
}
