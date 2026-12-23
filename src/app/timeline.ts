/**
 * The pinned sequence as a pure function of scroll progress (0..1). No three.js here:
 * the DOM overlay (main bundle) and the 3D chunk both read it, so text and phone agree.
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

/**
 * A value through `[progress, value]` keys, as a monotone cubic: it flows through a key without
 * stopping and never overshoots, and equal neighbours hold still.
 */
export function track(...keys: [number, number][]) {
  const n = keys.length
  const d = keys.slice(1).map(([x, y], i) => (y - keys[i][1]) / (x - keys[i][0]))
  const m = keys.map((_, i) => {
    if (i === 0 || i === n - 1 || d[i - 1] * d[i] <= 0) return 0
    return (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i])
  })
  return (p: number) => {
    if (p <= keys[0][0]) return keys[0][1]
    if (p >= keys[n - 1][0]) return keys[n - 1][1]
    let i = 0
    while (p > keys[i + 1][0]) i++
    const h = keys[i + 1][0] - keys[i][0]
    const t = (p - keys[i][0]) / h
    const t2 = t * t
    const t3 = t2 * t
    return (
      (2 * t3 - 3 * t2 + 1) * keys[i][1] + (t3 - 2 * t2 + t) * h * m[i] +
      (3 * t2 - 2 * t3) * keys[i + 1][1] + (t3 - t2) * h * m[i + 1]
    )
  }
}

/** Focus order, by GLB part name. */
export const FOCUS_PARTS = ["glass", "screen", "board", "battery"] as const
const FOCUS_START = 0.27
const FOCUS_LEN = 0.085
const FOCUS_END = FOCUS_START + FOCUS_LEN * FOCUS_PARTS.length
const focusStart = (i: number) => FOCUS_START + i * FOCUS_LEN

/** How much part `i` holds the stage: one leaves while the next arrives. */
export const focusWeight = (p: number, i: number) => {
  const a = focusStart(i)
  const b = a + FOCUS_LEN
  return window01(p, a - 0.014, a + 0.014, b - 0.014, b + 0.014)
}
/** Callout opacity of focus `i`: narrower than the weight, so only one is ever on screen. */
export const focusText = (p: number, i: number) => {
  const a = focusStart(i)
  const b = a + FOCUS_LEN
  return window01(p, a + 0.014, a + 0.026, b - 0.026, b - 0.014)
}

/** DOM beats (everything but the callouts) and their opacity windows. */
export const BEATS = {
  hero: (p: number) => 1 - ramp(p, 0.025, 0.05),
  /** Still of the phone shown until the first 3D frame; leaves with the hero if scrolled early. */
  still: (p: number) => 1 - ramp(p, 0.015, 0.04),
  caption: (p: number) => window01(p, 0.688, 0.7, 0.715, 0.727),
  luciomior: (p: number) => window01(p, 0.735, 0.748, 0.838, 0.85),
  arcanorda: (p: number) => ramp(p, 0.888, 0.902),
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
  caption: 0.707,
  luciomior: 0.77,
  arcanorda: 0.93,
  topic0: focusStart(0) + FOCUS_LEN / 2,
  topic1: focusStart(1) + FOCUS_LEN / 2,
  topic2: focusStart(2) + FOCUS_LEN / 2,
  topic3: focusStart(3) + FOCUS_LEN / 2,
}

const TURN = Math.PI * 2
// Phone attitude, radians. Hero three quarters, round the back past the lenses, on to the exploded
// view, square to the viewer for the projects, one full turn between them, then it leans back.
const yaw = track(
  [0, -0.5], [0.04, -0.3], [0.1, 2.72], [0.155, 3.62], [0.215, TURN - 0.72], [0.62, TURN - 0.62],
  [0.69, TURN - 0.12], [0.74, TURN - 0.2], [0.835, TURN - 0.06], [0.895, 2 * TURN - 0.2], [1, 2 * TURN - 0.04],
)
const pitch = track([0, 0.03], [0.1, 0.12], [0.155, 0.02], [0.22, 0.36], [0.62, 0.36], [0.69, 0.02], [0.96, 0.02], [1, -0.16])
const roll = track([0, 0], [0.09, -0.06], [0.16, 0.05], [0.22, 0.1], [0.62, 0.1], [0.69, 0], [1, 0])

/** Everything the 3D needs at progress `p`. Filled in place: no allocation per frame. */
export type Frame = {
  yaw: number
  pitch: number
  roll: number
  /** Close on the camera lenses while the back goes by. */
  macro: number
  explode: number
  focus: number[]
  /** Sum of `focus`, and how far through its window the part on stage is (-1..1). */
  focused: number
  drift: number
  /** Whole again and near the camera, for the projects. */
  front: number
  /** Screen content: 0 the page itself, 1 Lucio Mior, 2 Arcanorda; fractions slide between them. */
  app: number
  /** How far each project's page is scrolled, 0..1. */
  scroll: [number, number]
}

export const createFrame = (): Frame => ({
  yaw: 0,
  pitch: 0,
  roll: 0,
  macro: 0,
  explode: 0,
  focus: FOCUS_PARTS.map(() => 0),
  focused: 0,
  drift: 0,
  front: 0,
  app: 0,
  scroll: [0, 0],
})

export function sample(p: number, f: Frame): Frame {
  f.yaw = yaw(p)
  f.pitch = pitch(p)
  f.roll = roll(p)
  f.macro = window01(p, 0.06, 0.105, 0.135, 0.18)
  f.explode = window01(p, 0.17, 0.262, FOCUS_END, 0.695)
  f.focused = 0
  f.drift = 0
  for (let i = 0; i < f.focus.length; i++) {
    const w = focusWeight(p, i)
    f.focus[i] = w
    f.focused += w
    f.drift += w * (((p - focusStart(i)) / FOCUS_LEN) * 2 - 1)
  }
  f.focused = Math.min(1, f.focused)
  f.front = ramp(p, 0.64, 0.735)
  // The first project slides up over the page; the second is swapped in while the phone shows its back.
  f.app = ramp(p, 0.722, 0.745) + (p > 0.865 ? 1 : 0)
  f.scroll[0] = ramp(p, 0.752, 0.845)
  f.scroll[1] = ramp(p, 0.905, 0.99)
  return f
}
