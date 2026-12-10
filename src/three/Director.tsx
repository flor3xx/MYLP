import { useFrame } from "@react-three/fiber"
import { MathUtils, Vector3 } from "three"
import { sequence } from "../app/sequence"
import { sample } from "../app/timeline"
import { BOOK_AT, RUNE_AT, rig } from "./rig"

export const FOV = 30
const TAN = Math.tan(MathUtils.degToRad(FOV / 2))
/** Slight look from above, constant: objects turn, the camera only pans and dollies. */
const ELEVATION = 0.07

/**
 * Framing: what to fit (`w` x `h` world units) and where on screen: centered at (`fx`, `fy`)
 * as fractions of the viewport, filling at most `fw` of its width and `fh` of its height.
 */
type View = { fx: number; fy: number; fw: number; fh: number; w: number; h: number }
type Views = Record<"hero" | "exploded" | "focus" | "front" | "book" | "rune", View>

// Mobile: object in the top ~60%, text in the bottom third.
const MOBILE: Views = {
  hero: { fx: 0.5, fy: 0.56, fw: 0.7, fh: 0.42, w: 0.8, h: 1.55 },
  exploded: { fx: 0.5, fy: 0.44, fw: 0.92, fh: 0.6, w: 1.5, h: 2.5 },
  focus: { fx: 0.36, fy: 0.3, fw: 0.6, fh: 0.4, w: 0.75, h: 1.5 },
  front: { fx: 0.5, fy: 0.4, fw: 0.6, fh: 0.46, w: 0.8, h: 1.55 },
  book: { fx: 0.5, fy: 0.34, fw: 0.84, fh: 0.44, w: 2.4, h: 1.6 },
  rune: { fx: 0.31, fy: 0.3, fw: 0.5, fh: 0.4, w: 1.9, h: 1.9 },
}
// Desktop: object left of center, text in a right column.
const DESKTOP: Views = {
  hero: { fx: 0.7, fy: 0.52, fw: 0.3, fh: 0.66, w: 0.8, h: 1.55 },
  exploded: { fx: 0.55, fy: 0.5, fw: 0.5, fh: 0.8, w: 1.5, h: 2.5 },
  focus: { fx: 0.36, fy: 0.46, fw: 0.4, fh: 0.62, w: 0.75, h: 1.5 },
  front: { fx: 0.42, fy: 0.5, fw: 0.4, fh: 0.64, w: 0.8, h: 1.55 },
  book: { fx: 0.34, fy: 0.5, fw: 0.46, fh: 0.62, w: 2.1, h: 1.6 },
  rune: { fx: 0.27, fy: 0.5, fw: 0.36, fh: 0.62, w: 1.9, h: 1.9 },
}

const view: View = { ...MOBILE.hero }
function mix(to: View, k: number) {
  if (k <= 0) return
  view.fx += (to.fx - view.fx) * k
  view.fy += (to.fy - view.fy) * k
  view.fw += (to.fw - view.fw) * k
  view.fh += (to.fh - view.fh) * k
  view.w += (to.w - view.w) * k
  view.h += (to.h - view.h) * k
}

const target = new Vector3()
const DIR = new Vector3(0, Math.sin(ELEVATION), Math.cos(ELEVATION))
// `?p=0.42` pins the progress, for stills and QA.
const PINNED = Number.parseFloat(new URLSearchParams(location.search).get("p") ?? "")

/** Samples the timeline from the damped scroll progress and places the camera. */
export function Director() {
  useFrame(({ camera, size }, delta) => {
    const goal = Number.isFinite(PINNED) ? PINNED : sequence.progress
    rig.p = Number.isFinite(PINNED) ? goal : MathUtils.damp(rig.p, goal, 7, Math.min(delta, 0.1))
    const f = sample(rig.p, rig.frame)
    rig.mobile = size.width < 900
    const V = rig.mobile ? MOBILE : DESKTOP
    MOBILE.hero.fh = size.height <= 700 ? 0.36 : 0.42

    let fsum = 0
    for (const w of f.focus) fsum += w
    // Frame the part in focus by its own bounds: a small board fills as much of the screen as the glass.
    V.focus.w = Math.max(0.3, rig.focusW * 1.08)
    V.focus.h = Math.max(0.3, rig.focusH * 1.08)
    Object.assign(view, V.hero)
    mix(V.exploded, f.tilt)
    mix(V.focus, fsum)
    mix(V.front, f.front)
    mix(V.book, f.bookOut)
    mix(V.rune, f.runeOut)

    target.set(0, 0, 0).lerp(rig.focus, fsum).lerp(BOOK_AT, f.bookOut).lerp(RUNE_AT, f.runeOut)
    rig.target.copy(target)

    const aspect = size.width / size.height
    const dist = Math.max(view.h / (2 * TAN * view.fh), view.w / (2 * TAN * aspect * view.fw))
    const visH = 2 * TAN * dist
    // Pan so the target lands at (fx, fy) instead of the center.
    target.x += (0.5 - view.fx) * visH * aspect
    target.y -= (0.5 - view.fy) * visH
    camera.position.copy(DIR).multiplyScalar(dist).add(target)
    camera.lookAt(target)
  }, -1)
  return null
}
