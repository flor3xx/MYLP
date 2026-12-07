import { useFrame } from "@react-three/fiber"
import { useMemo } from "react"
import { MathUtils } from "three"
import { sectionProgress } from "../app/scroll"
import { HERO_MEDIA } from "../data/copy/projects"
import { Model, type RigProps } from "./Model"
import { box, group, parts } from "./parts"

// Front to back. Each layer moves along local Z when the hero scrolls away.
const LAYERS = ["glass", "screen", "frame", "board", "battery", "back"] as const
const GAP = 0.45

function placeholder() {
  return group(
    ...LAYERS.map((name, i) => box(name, [1.4, 2.8, 0.04], [0, 0, (2.5 - i) * 0.05], i === 1 ? "#3b3b44" : "#9a9aa2")),
  )
}

function PhoneRig({ root }: RigProps) {
  const layers = useMemo(() => parts(root, LAYERS), [root])

  useFrame(() => {
    // Hero starts at ~0.5 (top of page); explode over the next stretch of scroll.
    const explode = MathUtils.smoothstep(sectionProgress.top ?? 0.5, 0.5, 0.85)
    layers.forEach(({ object, rest }, i) => {
      object.position.z = rest.z + (LAYERS.length / 2 - 0.5 - i) * GAP * explode
    })
    root.rotation.set(-0.15, 0.5 + explode * 0.5, 0)
  })

  return <primitive object={root} />
}

export default function PhoneScene() {
  return <Model url={HERO_MEDIA.model} placeholder={placeholder} Rig={PhoneRig} />
}
