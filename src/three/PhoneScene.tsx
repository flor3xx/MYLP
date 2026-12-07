import { useFrame } from "@react-three/fiber"
import { useMemo, useRef } from "react"
import { MathUtils, type Group } from "three"
import { HERO_MEDIA } from "../data/copy/projects"
import { dress } from "./look"
import { Model, type RigProps } from "./Model"
import { box, group, parts, type Part } from "./parts"
import {
  callouts,
  footprint,
  layoutFor,
  onScreen,
  place,
  rightCorner,
  slotOnScreen,
  slotProgress,
  slotTop,
  writeCallouts,
  type Footprint,
} from "./stage"

// The four drawn layers, top to bottom: Vetro, Interfaccia, Codice, Motore. Frame and back ride with their neighbors.
const LAYERS = [["glass"], ["screen"], ["frame", "board"], ["battery", "back"]] as const
const GAP = 0.5
const INTRO = { stagger: 0.1, duration: 0.6, lift: 1.1 }
// Dev-only: `?poster` freezes the hero fully exploded, to capture /media/hero-poster.webp.
const POSTER = import.meta.env.DEV && new URLSearchParams(location.search).has("poster")

function placeholder() {
  return group(
    ...["glass", "screen", "frame", "board", "battery", "back"].map((name, i) =>
      box(name, [0.72, 1.5, 0.02], [0, 0, (2.5 - i) * 0.025]),
    ),
  )
}

const easeOut = (t: number) => 1 - (1 - t) ** 3
const offset = (layer: Part[], amount: number) => {
  for (const { object, rest } of layer) object.position.z = rest.z + amount
}

/**
 * `hero`: assembles once on load, then the first stretch of scroll pulls the layers apart and the callouts appear.
 * `services`: a second copy under the services title that separates as its slot reaches the middle of the screen.
 */
function makePhoneRig(slot: "hero" | "services") {
  return function PhoneRig({ root: source }: RigProps) {
    const outer = useRef<Group>(null)
    const { root, layers } = useMemo(() => {
      dress(source)
      const root = slot === "hero" ? source : source.clone(true)
      return { root, layers: LAYERS.map((names) => parts(root, names)) }
    }, [source])
    const state = useRef({ explode: 0, start: -1, fp: undefined as Footprint | undefined })

    useFrame(({ camera, size, clock }, delta) => {
      const g = outer.current
      const rect = slotOnScreen(slot)
      if (!g || !rect) return
      const s = state.current

      if (!s.fp) {
        layers.forEach((layer, i) => offset(layer, (LAYERS.length - 1 - i) * GAP))
        g.position.set(0, 0, 0)
        g.scale.setScalar(1)
        s.fp = footprint(g, camera)
        s.start = clock.elapsedTime
      }

      const target =
        slot === "services"
          ? MathUtils.smoothstep(slotProgress("services", size), 0.15, 0.4)
          : POSTER
            ? 1
            : MathUtils.smoothstep(window.scrollY, 10, Math.max(120, slotTop("hero") * 0.8))
      s.explode = POSTER ? 1 : MathUtils.damp(s.explode, target, 8, delta)

      const elapsed = slot === "hero" && !POSTER ? clock.elapsedTime - s.start : 99
      layers.forEach((layer, i) => {
        // Load: layers drop in bottom first and stack up in ~900ms; then scroll pulls them apart.
        const k = easeOut(MathUtils.clamp((elapsed - (LAYERS.length - 1 - i) * INTRO.stagger) / INTRO.duration, 0, 1))
        offset(layer, (LAYERS.length - 1 - i) * GAP * s.explode + (1 - k) * INTRO.lift * (1 + i * 0.25))
      })

      const layout = layoutFor(size)
      if (slot === "hero") place(g, s.fp, rect, layout.fx, layout.maxW, camera, size)
      else place(g, s.fp, rect, 0.5, 0.9, camera, size)
      g.visible = onScreen(rect, size)
      if (slot === "services") return
      g.updateMatrixWorld(true)

      const opacity = g.visible ? MathUtils.smoothstep(s.explode, 0.4, 0.7) : 0
      const anchors = layers.map((layer) => rightCorner(layer[0].object, camera, size))
      anchors.forEach((a) => (a[0] -= 10))
      writeCallouts(callouts.hero ?? [], anchors, rect.x + rect.w * layout.column, opacity, 38)
    })

    return (
      <group ref={outer}>
        <group rotation={[-Math.PI / 2, 0, 0]}>
          <primitive object={root} />
        </group>
      </group>
    )
  }
}

const HeroRig = makePhoneRig("hero")
const ServicesRig = makePhoneRig("services")

export default function PhoneScene() {
  return (
    <>
      <Model url={HERO_MEDIA.model} placeholder={placeholder} Rig={HeroRig} />
      <Model url={HERO_MEDIA.model} placeholder={placeholder} Rig={ServicesRig} />
    </>
  )
}
