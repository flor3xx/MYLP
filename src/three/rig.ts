import { Euler, Vector3, type Camera, type Object3D } from "three"
import { createFrame } from "../app/timeline"

/**
 * Per-frame state shared by the director, the phone and the renderer. The director samples the
 * timeline once per frame (priority -1); the phone reads it (priority 0) after the camera is set.
 */
export const rig = {
  /** Damped scroll progress. */
  p: 0,
  frame: createFrame(),
  /** `?p=` pins the progress: springs snap, so a capture is always the settled pose. */
  pinned: false,
  /** Light coming up after the first frame: 0 rim only, 1 full studio. */
  power: 0,
  /** Turns the studio around the phone: this is what sweeps the highlights along the metal. */
  studio: new Euler(),
  /** Size of the focused part(s) in its face plane, world units: the camera frames it. */
  focusW: 0.75,
  focusH: 1.5,
  /** World point of the lens module, for the close-up. */
  lens: new Vector3(),
  mobile: true,
  /** Camera target before the framing pan, and its distance: what is in focus for the lens. */
  target: new Vector3(),
  distance: 8,
  /** Depth of field strength, 0 = sharp everywhere. */
  blur: 0,
  /** Whether this device draws it; without it the parts behind the subject go darker instead. */
  dof: false,
  /** The clear glass while it is on stage: it has no depth, so it is drawn sharp over the blurred rest. */
  over: null as Object3D | null,
  /** Pointer, -1..1, damped. Zero on touch. */
  px: 0,
  py: 0,
}

/** Where the part in focus stands: in front of everything else. */
export const PODIUM = new Vector3(0, 0, 1.5)

const v = new Vector3()

/** Projects a world point to canvas pixels, into `out`. */
export function toScreen(point: Vector3, camera: Camera, w: number, h: number, out: [number, number]) {
  v.copy(point).project(camera)
  out[0] = ((v.x + 1) / 2) * w
  out[1] = ((1 - v.y) / 2) * h
  return out
}
