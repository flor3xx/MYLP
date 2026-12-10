import { BEATS, type BeatId } from "./timeline"

/**
 * Shared state of the pinned sequence. The scroll listener (main bundle) writes `progress`
 * and the DOM beats; the 3D chunk reads `progress` and writes the callouts. No React state per frame.
 */
export const sequence = {
  progress: 0,
  /** Document top and scrollable length of the tall container, measured on resize only. */
  top: 0,
  length: 1,
  beats: new Map<BeatId, HTMLElement>(),
  topics: [] as (CalloutEl | undefined)[],
  rune: [] as (CalloutEl | undefined)[],
}

export function measureSequence(el: HTMLElement) {
  const r = el.getBoundingClientRect()
  sequence.top = r.top + window.scrollY
  // The stage is 100svh; innerHeight changes when the mobile URL bar collapses and would make the story jump.
  const stage = el.querySelector<HTMLElement>(".seq__stage")
  sequence.length = Math.max(1, r.height - (stage?.offsetHeight ?? window.innerHeight))
}

export function readProgress() {
  const p = (window.scrollY - sequence.top) / sequence.length
  sequence.progress = p < 0 ? 0 : p > 1 ? 1 : p
  return sequence.progress
}

/** Opacity only; `is-on` makes a beat's links clickable. */
export function writeBeats(p: number) {
  for (const [id, el] of sequence.beats) {
    const o = BEATS[id](p)
    el.style.opacity = o.toFixed(3)
    el.classList.toggle("is-on", o > 0.5)
  }
}

export type CalloutEl = { root: HTMLElement; line: HTMLElement; label: HTMLElement; shown: boolean }

/** Ref callback target for a `.callout` element: dot, line, label as its three children. */
export const calloutEl = (root: HTMLElement): CalloutEl => ({
  root,
  line: root.children[1] as HTMLElement,
  label: root.children[2] as HTMLElement,
  shown: false,
})

/**
 * One callout: dot at the anchor (ax, ay), straight leader line to (lx - 10, ly), label at (lx, ly).
 * Only transform and opacity are written, never layout.
 */
export function writeCallout(el: CalloutEl, ax: number, ay: number, lx: number, ly: number, opacity: number) {
  if (opacity <= 0.01) {
    if (el.shown) {
      el.root.style.opacity = "0"
      el.root.style.visibility = "hidden"
    }
    el.shown = false
    return
  }
  if (!el.shown) el.root.style.visibility = "visible"
  el.shown = true
  const dx = lx - 10 - ax
  const dy = ly - ay
  el.root.style.opacity = opacity.toFixed(3)
  el.root.style.transform = `translate3d(${ax.toFixed(1)}px, ${ay.toFixed(1)}px, 0)`
  el.line.style.transform = `rotate(${Math.atan2(dy, dx).toFixed(4)}rad) scaleX(${Math.hypot(dx, dy).toFixed(1)})`
  el.label.style.transform = `translate3d(${(lx - ax).toFixed(1)}px, ${dy.toFixed(1)}px, 0)`
}

/** A column of callouts: labels at x = `column`, at least `gap` px apart, each level with its anchor when possible. */
export function writeColumn(els: (CalloutEl | undefined)[], anchors: [number, number][], column: number, opacity: number, gap: number) {
  let lastY = -Infinity
  anchors.forEach(([ax, ay], i) => {
    const el = els[i]
    if (!el) return
    const ly = Math.max(ay, lastY + gap)
    lastY = ly
    writeCallout(el, ax, ay, column, ly, opacity)
  })
}
