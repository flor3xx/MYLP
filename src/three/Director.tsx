import { useFrame } from "@react-three/fiber"
import { useEffect } from "react"
import { Euler, MathUtils, Vector3, type DirectionalLight } from "three"
import { sequence } from "../app/sequence"
import { sample } from "../app/timeline"
import { PODIUM, rig } from "./rig"

/** A long lens: little perspective, like a product photograph. */
export const FOV = 22
const TAN = Math.tan(MathUtils.degToRad(FOV / 2))
/** Slight look from above. */
const ELEVATION = 0.06

/**
 * Framing: what to fit (`w` x `h` world units) and where on screen: centered at (`fx`, `fy`)
 * as fractions of the viewport, filling at most `fw` of its width and `fh` of its height.
 */
type View = { fx: number; fy: number; fw: number; fh: number; w: number; h: number }
type Views = Record<"hero" | "macro" | "exploded" | "focus" | "front", View>

// Mobile: phone in the top ~60%, text in the bottom third.
const MOBILE: Views = {
  hero: { fx: 0.5, fy: 0.56, fw: 0.7, fh: 0.43, w: 0.8, h: 1.55 },
  macro: { fx: 0.4, fy: 0.46, fw: 0.86, fh: 0.5, w: 0.52, h: 0.52 },
  exploded: { fx: 0.52, fy: 0.48, fw: 0.94, fh: 0.7, w: 2.15, h: 2 },
  focus: { fx: 0.35, fy: 0.37, fw: 0.58, fh: 0.48, w: 0.75, h: 1.5 },
  front: { fx: 0.5, fy: 0.335, fw: 0.84, fh: 0.53, w: 0.74, h: 1.5 },
}
// Desktop: phone left of center, text in a right column.
const DESKTOP: Views = {
  hero: { fx: 0.7, fy: 0.52, fw: 0.34, fh: 0.76, w: 0.8, h: 1.55 },
  macro: { fx: 0.38, fy: 0.5, fw: 0.6, fh: 0.72, w: 0.5, h: 0.42 },
  exploded: { fx: 0.54, fy: 0.5, fw: 0.66, fh: 0.9, w: 1.9, h: 1.8 },
  focus: { fx: 0.35, fy: 0.5, fw: 0.4, fh: 0.74, w: 0.75, h: 1.5 },
  front: { fx: 0.35, fy: 0.5, fw: 0.42, fh: 0.88, w: 0.74, h: 1.5 },
}

const view: View = { ...MOBILE.hero }
function mix(to: View, k: number) {
  if (k <= 0) return
  view.fx += (to.fx - view.fx) * k
  view.fy += (to.fy - view.fy) * k
  view.fw += (to.fw - view.fw) * k
  view.fh += (to.fh - view.fh) * k
  // Zoom in ratios, so a push-in keeps an even speed.
  view.w *= (to.w / view.w) ** k
  view.h *= (to.h / view.h) ** k
}

const target = new Vector3()
const attitude = new Euler()
/** Center of the lens module in the phone's own space (art/phone-v3/build.py). */
const LENS = new Vector3(0.155, 0.53, -0.06)
const DIR = new Vector3(0, Math.sin(ELEVATION), Math.cos(ELEVATION))
// `?p=0.42` pins the progress, for stills and QA; `&power=0` keeps the lights low.
const params = new URLSearchParams(location.search)
const PINNED = Number.parseFloat(params.get("p") ?? "")
const POWER = Number.parseFloat(params.get("power") ?? "1")
rig.pinned = Number.isFinite(PINNED)

const pointer = { x: 0, y: 0 }
let since = 0
/** True shortly after the canvas has replaced the still, so nobody misses the lights coming up. */
function started(now: number) {
  if (!since && document.querySelector(".seq.is-live")) since = now
  return since > 0 && now - since > 0.35
}

/** Samples the timeline from the damped scroll progress, brings the lights up and places the camera. */
export function Director() {
  useEffect(() => {
    if (!matchMedia("(pointer: fine)").matches) return
    const onMove = (e: PointerEvent) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1
      pointer.y = (e.clientY / window.innerHeight) * 2 - 1
    }
    window.addEventListener("pointermove", onMove, { passive: true })
    return () => window.removeEventListener("pointermove", onMove)
  }, [])

  useFrame(({ camera, size, scene, clock }, delta) => {
    const dt = Math.min(delta, 0.1)
    const live = started(clock.elapsedTime)
    if (rig.pinned) {
      rig.p = PINNED
      rig.power = POWER
    } else {
      rig.p = MathUtils.damp(rig.p, sequence.progress, 6.5, dt)
      // Someone who lands mid-story gets full light at once.
      if (live) rig.power = rig.p > 0.06 ? 1 : Math.min(1, rig.power + dt / 2.4)
      rig.px = MathUtils.damp(rig.px, pointer.x, 3, dt)
      rig.py = MathUtils.damp(rig.py, pointer.y, 3, dt)
    }
    const f = sample(rig.p, rig.frame)
    // The studio swings in as the lights come up, then keeps turning a little under each close-up.
    const up = 1 - (1 - rig.power) ** 3
    rig.studio.set(0, -1.9 * (1 - up) + 0.5 * f.drift * f.focused, 0)
    const key = scene.getObjectByName("key") as DirectionalLight | undefined
    if (key) key.intensity = 1.5 * up

    rig.mobile = size.width < 900
    const V = rig.mobile ? MOBILE : DESKTOP
    MOBILE.hero.fh = size.height <= 700 ? 0.37 : 0.43
    // Short phones: a smaller phone leaves room for the project text under it.
    MOBILE.front.fh = size.height <= 600 ? 0.43 : size.height <= 760 ? 0.49 : 0.53
    MOBILE.front.fy = size.height <= 600 ? 0.255 : size.height <= 760 ? 0.295 : 0.335
    // Frame the part in focus by its own bounds: a small board fills as much of the screen as the glass.
    V.focus.w = Math.max(0.3, rig.focusW * 1.06)
    V.focus.h = Math.max(0.3, rig.focusH * 1.06)
    Object.assign(view, V.hero)
    mix(V.exploded, Math.max(f.explode, MathUtils.smoothstep(rig.p, 0.13, 0.2) * (1 - f.front)))
    mix(V.macro, f.macro)
    mix(V.focus, f.focused)
    mix(V.front, f.front)

    // The lens module moves with the phone, whose attitude this frame already knows.
    rig.lens.copy(LENS).applyEuler(attitude.set(f.pitch, f.yaw, f.roll))
    target.set(0, 0, 0).lerp(rig.lens, f.macro).lerp(PODIUM, f.focused)
    rig.target.copy(target)

    const aspect = size.width / size.height
    const dist = Math.max(view.h / (2 * TAN * view.fh), view.w / (2 * TAN * aspect * view.fw))
    rig.distance = dist
    rig.blur = Math.max(0.55 * f.macro, f.focused)
    const visH = 2 * TAN * dist
    // Pan so the target lands at (fx, fy) instead of the center.
    target.x += (0.5 - view.fx) * visH * aspect
    target.y -= (0.5 - view.fy) * visH
    camera.position.copy(DIR).multiplyScalar(dist).add(target)
    camera.lookAt(target)
  }, -1)
  return null
}
