import { useFrame } from "@react-three/fiber"
import { useMemo, useRef } from "react"
import { MathUtils, type Group } from "three"
import { dress, plate } from "./look"
import { Model, type RigProps } from "./Model"
import { box, group, parts } from "./parts"
import { callouts, footprint, layoutFor, onScreen, place, rightCorner, slotOnScreen, slotProgress, writeCallouts, type Footprint } from "./stage"

// Labeled groups top to bottom (Copertina, Biografia, Poesie, Libri), then the unlabeled back cover.
const LAYERS = [["cover_front"], ["pages_5", "pages_4"], ["pages_3", "pages_2"], ["pages_1", "pages_0"], ["cover_back"]] as const
const GAP = 0.36

// Origins sit on the spine (x = 0), the book spans x 0..1.
function placeholder() {
  const leaf = (name: string, z: number) => box(name, [1, 1.4, 0.03], [0.5, 0, z])
  return group(
    box("spine", [0.07, 1.4, 0.24], [-0.035, 0, 0]),
    leaf("cover_back", -0.105),
    ...Array.from({ length: 6 }, (_, i) => leaf(`pages_${i}`, -0.075 + i * 0.03)),
    leaf("cover_front", 0.105),
  )
}

function makeBookRig(key: string) {
  return function BookRig({ root }: RigProps) {
    const outer = useRef<Group>(null)
    const { layers, spine } = useMemo(() => {
      dress(root)
      const cover = root.getObjectByName("cover_front")
      if (cover && !cover.userData.titled) {
        // Gold title bar and a thin rule near the top edge, like the site's header.
        cover.userData.titled = true
        const bar = plate(0.56, 0.13, "#cfab59")
        bar.position.set(0.52, 0.45, 0.0155)
        const rule = plate(0.4, 0.025, "#6d6556")
        rule.position.set(0.44, 0.3, 0.0155)
        cover.add(bar, rule)
      }
      return { layers: LAYERS.map((names) => parts(root, names)), spine: root.getObjectByName("spine") }
    }, [root])
    const state = useRef({ explode: 0, fp: undefined as Footprint | undefined })

    useFrame(({ camera, size }, delta) => {
      const g = outer.current
      const rect = slotOnScreen(key)
      if (!g || !rect) return
      const s = state.current
      const apply = (amount: number) =>
        layers.forEach((layer, i) => {
          for (const { object, rest } of layer) object.position.z = rest.z + (LAYERS.length - 1 - i) * GAP * amount
        })

      if (!s.fp) {
        apply(1)
        g.position.set(0, 0, 0)
        g.scale.setScalar(1)
        s.fp = footprint(g, camera)
      }

      s.explode = MathUtils.damp(s.explode, MathUtils.smoothstep(slotProgress(key, size), 0.2, 0.45), 8, delta)
      apply(s.explode)
      if (spine) spine.visible = s.explode < 0.05

      const layout = layoutFor(size)
      place(g, s.fp, rect, layout.fx, layout.maxW, camera, size)
      g.visible = onScreen(rect, size)
      g.updateMatrixWorld(true)

      const anchors = layers.slice(0, 4).map((layer) => rightCorner(layer[0].object, camera, size))
      anchors.forEach((a) => (a[0] -= 8))
      const opacity = g.visible ? MathUtils.smoothstep(s.explode, 0.4, 0.75) : 0
      writeCallouts(callouts[key] ?? [], anchors, rect.x + rect.w * layout.column, opacity, 38)
    })

    return (
      <group ref={outer}>
        <group rotation={[-Math.PI / 2, 0, 0]}>
          <group position={[-0.5, 0, 0]}>
            <primitive object={root} />
          </group>
        </group>
      </group>
    )
  }
}

export default function BookScene({ url, progressKey }: { url: string; progressKey: string }) {
  const Rig = useMemo(() => makeBookRig(progressKey), [progressKey])
  return <Model url={url} placeholder={placeholder} Rig={Rig} />
}
