import { useFrame } from "@react-three/fiber"
import { useMemo } from "react"
import { MathUtils } from "three"
import { sectionProgress } from "../app/scroll"
import { Model, type RigProps } from "./Model"
import { box, group, parts } from "./parts"

const PAGES = Array.from({ length: 6 }, (_, i) => `pages_${i}`)
const W = 1.4
const H = 2

// Origins sit on the spine (x = 0), so rotating around Y swings a cover/page open.
function placeholder() {
  const hinged = (name: string, z: number, color: string) => {
    const leaf = box(`${name}_mesh`, [W, H, 0.03], [W / 2, 0, 0], color)
    const pivot = group(leaf)
    pivot.name = name
    pivot.position.z = z
    return pivot
  }
  return group(
    box("spine", [0.06, H, 0.36], [0, 0, 0], "#5a4a3a"),
    hinged("cover_back", -0.17, "#6b5a48"),
    ...PAGES.map((name, i) => hinged(name, -0.12 + i * 0.048, "#e8e3da")),
    hinged("cover_front", 0.17, "#6b5a48"),
  )
}

function makeBookRig(key: string) {
  return function BookRig({ root }: RigProps) {
    const [front] = useMemo(() => parts(root, ["cover_front"]), [root])
    const pages = useMemo(() => parts(root, PAGES), [root])

    useFrame(() => {
      const open = MathUtils.smoothstep(sectionProgress[key] ?? 0, 0.2, 0.55)
      if (front) front.object.rotation.y = -open * Math.PI * 0.95
      pages.forEach(({ object }, i) => {
        object.rotation.y = -open * Math.PI * (0.2 + (0.6 * (pages.length - 1 - i)) / Math.max(1, pages.length - 1))
      })
      root.rotation.set(0.25, -0.3 + open * 0.6, 0)
    })

    return <primitive object={root} />
  }
}

export default function BookScene({ url, progressKey }: { url: string; progressKey: string }) {
  const Rig = useMemo(() => makeBookRig(progressKey), [progressKey])
  return <Model url={url} placeholder={placeholder} Rig={Rig} />
}
