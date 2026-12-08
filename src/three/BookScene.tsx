import { useFrame } from "@react-three/fiber"
import { useMemo, useRef } from "react"
import type { Group } from "three"
import { dress } from "./look"
import { Model, type RigProps } from "./Model"
import { useWarm } from "./Warmup"
import { box, group } from "./parts"
import { BOOK_AT, rig } from "./rig"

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

// How far each leaf swings around the spine when fully open (radians): the cover and the first page
// go over to the left, the next pages lift just enough to fan.
const SWING: Record<string, number> = { cover_front: 2.75, pages_5: 2.6, pages_4: 0.1, pages_3: 0.06, pages_2: 0.03 }

const lerp = (a: number, b: number, t: number) => a + (b - a) * t

/** Rises out of the phone screen closed, opens, closes and sinks back in. */
function BookRig({ root }: RigProps) {
  const outer = useRef<Group>(null)
  const inner = useRef<Group>(null)
  const leaves = useMemo(() => {
    dress(root)
    return Object.entries(SWING).flatMap(([name, angle]) => {
      const object = root.getObjectByName(name)
      return object ? [{ object, angle }] : []
    })
  }, [root])

  useWarm(root)
  useFrame(() => {
    const g = outer.current
    const c = inner.current
    if (!g || !c) return
    const { bookOut: e, bookOpen: open } = rig.frame
    g.visible = e > 0.002
    if (!g.visible) return
    const s = rig.screen
    g.position.set(lerp(s.x, BOOK_AT.x, e), lerp(s.y, BOOK_AT.y, e), lerp(s.z, BOOK_AT.z, e))
    g.scale.setScalar(lerp(0.1, 1, e))
    // Closed it shows a little of its thickness; open it lies square to the viewer, tipped back a touch.
    g.rotation.set(lerp(-0.1, -0.28, open), lerp(0.42, 0.06, open), 0)
    // Keep the visible book centered: closed it spans 0..1, open about -0.9..1.
    c.position.x = lerp(-0.5, -0.05, open)
    for (const { object, angle } of leaves) object.rotation.y = -angle * open
  })

  return (
    <group ref={outer} visible={false}>
      <group ref={inner}>
        <primitive object={root} />
      </group>
    </group>
  )
}

export default function BookScene({ url }: { url: string }) {
  return <Model url={url} placeholder={placeholder} Rig={BookRig} />
}
