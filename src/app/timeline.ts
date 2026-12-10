/**
 * The pinned sequence as a pure function of scroll progress (0..1). No three.js here:
 * the DOM overlay (main bundle) and the 3D chunk both read it, so text and objects agree.
 */

const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x)
/** 0 before `a`, 1 after `b`, smooth in between. */
export const ramp = (p: number, a: number, b: number) => {
  const t = clamp01((p - a) / (b - a))
  return t * t * (3 - 2 * t)
}
/** Up over a0..a1, down over b0..b1. */
export const window01 = (p: number, a0: number, a1: number, b0: number, b1: number) =>
  ramp(p, a0, a1) * (1 - ramp(p, b0, b1))

/** Focus order, by GLB part name. */
export const FOCUS_PARTS = ["glass", "screen", "board", "battery"] as const
const FOCUS_START = 0.14
const FOCUS_LEN = 0.12
const focusStart = (i: number) => FOCUS_START + i * FOCUS_LEN

/** Camera weight of focus `i`: neighbours cross-fade so the camera never falls back between parts. */
export const focusWeight = (p: number, i: number) => {
  const a = focusStart(i)
  const b = a + FOCUS_LEN
  return window01(p, a - 0.015, a + 0.015, b - 0.015, b + 0.015)
}
/** Callout opacity of focus `i`: narrower than the weight, so only one is ever on screen. */
export const focusText = (p: number, i: number) => {
  const a = focusStart(i)
  const b = a + FOCUS_LEN
  return window01(p, a + 0.012, a + 0.03, b - 0.03, b - 0.012)
}

/** DOM beats (everything but the callouts) and their opacity windows. */
export const BEATS = {
  hero: (p: number) => 1 - ramp(p, 0.045, 0.08),
  /** Still of the phone shown until the first 3D frame; leaves with the hero if scrolled early. */
  still: (p: number) => 1 - ramp(p, 0.02, 0.06),
  caption: (p: number) => window01(p, 0.628, 0.642, 0.668, 0.682),
  luciomior: (p: number) => window01(p, 0.7, 0.715, 0.83, 0.845),
  arcanorda: (p: number) => ramp(p, 0.875, 0.89),
  topic0: (p: number) => focusText(p, 0),
  topic1: (p: number) => focusText(p, 1),
  topic2: (p: number) => focusText(p, 2),
  topic3: (p: number) => focusText(p, 3),
} as const
export type BeatId = keyof typeof BEATS

/** Progress at which each beat is fully shown: keyboard focus scrolls there. */
export const BEAT_AT: Record<BeatId, number> = {
  hero: 0,
  still: 0,
  caption: 0.655,
  luciomior: 0.8,
  arcanorda: 0.985,
  topic0: focusStart(0) + FOCUS_LEN / 2,
  topic1: focusStart(1) + FOCUS_LEN / 2,
  topic2: focusStart(2) + FOCUS_LEN / 2,
  topic3: focusStart(3) + FOCUS_LEN / 2,
}

/** Rune callouts, once the stone has shattered. */
export const runeText = (p: number) => ramp(p, 0.95, 0.975)

/** Everything the 3D needs at progress `p`. Filled in place: no allocation per frame. */
export type Frame = {
  heroTurn: number
  /** Phone orientation: 0 facing the viewer, 1 tilted back in the 3/4 exploded view. */
  tilt: number
  explode: number
  /** Reassembled and facing the viewer, for the projects. */
  front: number
  focus: number[]
  /** Phone pushed back and darkened while the projects are out. */
  recede: number
  bookOut: number
  bookOpen: number
  runeOut: number
  runeBurst: number
}

export const createFrame = (): Frame => ({
  heroTurn: 0,
  tilt: 0,
  explode: 0,
  front: 0,
  focus: FOCUS_PARTS.map(() => 0),
  recede: 0,
  bookOut: 0,
  bookOpen: 0,
  runeOut: 0,
  runeBurst: 0,
})

export function sample(p: number, f: Frame): Frame {
  const back = ramp(p, 0.615, 0.665)
  f.heroTurn = ramp(p, 0, 0.08)
  f.tilt = ramp(p, 0.045, 0.12) * (1 - back)
  f.explode = ramp(p, 0.055, 0.13) * (1 - back)
  f.front = back
  for (let i = 0; i < f.focus.length; i++) f.focus[i] = focusWeight(p, i)
  f.recede = ramp(p, 0.68, 0.73)
  // The book comes out of the screen, opens, closes and goes back in; then the rune comes out.
  f.bookOut = window01(p, 0.67, 0.735, 0.835, 0.865)
  f.bookOpen = window01(p, 0.745, 0.8, 0.825, 0.85)
  f.runeOut = ramp(p, 0.86, 0.91)
  f.runeBurst = ramp(p, 0.92, 0.965)
  return f
}
