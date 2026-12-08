import { Vector3, type Camera } from "three"
import { createFrame } from "../app/timeline"

/**
 * Per-frame state shared by the director and the object rigs. The director samples the
 * timeline once per frame (priority -1); rigs read it (priority 0) after the camera is set.
 */
export const rig = {
  /** Damped scroll progress. */
  p: 0,
  frame: createFrame(),
  /** World point of the focused phone part(s), written by the phone rig, followed by the camera. */
  focus: new Vector3(),
  /** Size of the focused part(s), world units: the camera frames it. */
  focusExtent: 1.5,
  /** World point of the phone screen: where the book and the rune come out. */
  screen: new Vector3(0, 0, 0.07),
  mobile: true,
  /** Camera target before framing pan: the object in focus. */
  target: new Vector3(),
  /** Rigs that have their model: warm-up waits for all three. */
  ready: 0,
}

/** Where the book and the rune settle, in front of and above the receded phone. */
export const BOOK_AT = new Vector3(0, 0.1, 0.7)
export const RUNE_AT = new Vector3(0, 0.05, 0.6)

const v = new Vector3()

/** Projects a world point to canvas pixels, into `out`. */
export function toScreen(point: Vector3, camera: Camera, w: number, h: number, out: [number, number]) {
  v.copy(point).project(camera)
  out[0] = ((v.x + 1) / 2) * w
  out[1] = ((1 - v.y) / 2) * h
  return out
}
