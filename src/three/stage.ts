import { MathUtils, Mesh, Vector3, type Camera, type Object3D } from "three"

// Low FOV from far away: close to an isometric technical drawing, still a real perspective.
export const FOV = 22
export const CAMERA_DISTANCE = 14
/** Camera direction: 45deg around, ~35deg above, so flat objects read as iso rhombi. */
export const CAMERA_DIR = new Vector3(1, 0.98, 1).normalize()
export const CAMERA_POSITION = CAMERA_DIR.clone().multiplyScalar(CAMERA_DISTANCE).toArray()

export type Size = { width: number; height: number }
export type Rect = { x: number; y: number; w: number; h: number }

/** Document-space rects of every `[data-slot]`, re-measured on resize only (no reads per frame). */
const slots = new Map<string, Rect>()

export function measureSlots() {
  for (const el of document.querySelectorAll<HTMLElement>("[data-slot]")) {
    const r = el.getBoundingClientRect()
    slots.set(el.dataset.slot ?? "", { x: r.left, y: r.top + window.scrollY, w: r.width, h: r.height })
  }
}

/** The slot in viewport pixels for this frame, or undefined before the first measure. */
export function slotOnScreen(id: string): Rect | undefined {
  const r = slots.get(id)
  return r && { ...r, y: r.y - window.scrollY }
}

/** 0 when the slot's top meets the viewport bottom, 0.5 when centered, 1 when its bottom leaves the top. */
export function slotProgress(id: string, size: Size) {
  const r = slots.get(id)
  if (!r) return 0
  return MathUtils.clamp((size.height - (r.y - window.scrollY)) / (size.height + r.h), 0, 1)
}

/** Document-space top of a slot, for scroll ranges. */
export function slotTop(id: string) {
  return slots.get(id)?.y ?? 0
}

export const onScreen = (r: Rect, size: Size) => r.y + r.h > -80 && r.y < size.height + 80

const pxPerUnit = (size: Size) => size.height / (2 * CAMERA_DISTANCE * Math.tan(MathUtils.degToRad(FOV / 2)))

const right = new Vector3()
const up = new Vector3()
const v = new Vector3()

function basis(camera: Camera) {
  right.set(1, 0, 0).applyQuaternion(camera.quaternion)
  up.set(0, 1, 0).applyQuaternion(camera.quaternion)
}

export type Footprint = { cx: number; cy: number; w: number; h: number }

/** Extent of every mesh under `root` on the camera plane, in world units. */
export function footprint(root: Object3D, camera: Camera): Footprint {
  basis(camera)
  root.updateMatrixWorld(true)
  let minX = Infinity
  let maxX = -Infinity
  let minY = Infinity
  let maxY = -Infinity
  root.traverse((o) => {
    if (!(o instanceof Mesh)) return
    o.geometry.computeBoundingBox()
    const { min, max } = o.geometry.boundingBox!
    for (let i = 0; i < 8; i++) {
      v.set(i & 1 ? max.x : min.x, i & 2 ? max.y : min.y, i & 4 ? max.z : min.z).applyMatrix4(o.matrixWorld)
      const x = v.dot(right)
      const y = v.dot(up)
      minX = Math.min(minX, x)
      maxX = Math.max(maxX, x)
      minY = Math.min(minY, y)
      maxY = Math.max(maxY, y)
    }
  })
  return { cx: (minX + maxX) / 2, cy: (minY + maxY) / 2, w: maxX - minX, h: maxY - minY }
}

/**
 * Scales and moves `outer` so the footprint fills `rect` (at most `maxW` of its width),
 * centered at `fx` of the rect width. One camera for the whole page; objects move instead.
 */
export function place(outer: Object3D, fp: Footprint, rect: Rect, fx: number, maxW: number, camera: Camera, size: Size) {
  basis(camera)
  const ppu = pxPerUnit(size)
  const scale = Math.min(rect.h / fp.h, (rect.w * maxW) / fp.w) / ppu
  const sx = (rect.x + rect.w * fx - size.width / 2) / ppu
  const sy = (size.height / 2 - (rect.y + rect.h / 2)) / ppu
  outer.scale.setScalar(scale)
  outer.position
    .copy(right)
    .multiplyScalar(sx - fp.cx * scale)
    .addScaledVector(up, sy - fp.cy * scale)
}

/** Projects a world point to viewport pixels. */
export function toScreen(point: Vector3, camera: Camera, size: Size): [number, number] {
  v.copy(point).project(camera)
  return [((v.x + 1) / 2) * size.width, ((1 - v.y) / 2) * size.height]
}

/** Screen position of the right-most top corner of a mesh: where its callout anchors. */
export function rightCorner(mesh: Object3D, camera: Camera, size: Size): [number, number] {
  let best: [number, number] = [-Infinity, 0]
  if (!(mesh instanceof Mesh)) return toScreen(mesh.getWorldPosition(v), camera, size)
  mesh.geometry.computeBoundingBox()
  const { min, max } = mesh.geometry.boundingBox!
  for (let i = 0; i < 4; i++) {
    const p = toScreen(
      v.set(i & 1 ? max.x : min.x, i & 2 ? max.y : min.y, max.z).applyMatrix4(mesh.matrixWorld),
      camera,
      size,
    )
    if (p[0] > best[0]) best = p
  }
  return best
}

export type CalloutEl = { root: HTMLElement; line: HTMLElement; label: HTMLElement; shown: boolean }

/**
 * Writes one act's callouts: dot at each anchor, label in a fixed column, leader line between.
 * Labels keep `gap` px apart; only transforms and opacity are written (no layout reads).
 */
export function writeCallouts(els: (CalloutEl | undefined)[], anchors: [number, number][], column: number, opacity: number, gap: number) {
  let lastY = -Infinity
  anchors.forEach(([ax, ay], i) => {
    const el = els[i]
    if (!el) return
    if (opacity <= 0.01) {
      if (el.shown) el.root.style.opacity = "0"
      el.shown = false
      return
    }
    const ly = Math.max(ay, lastY + gap)
    lastY = ly
    const dx = column - 10 - ax
    const dy = ly - ay
    el.shown = true
    el.root.style.opacity = opacity.toFixed(3)
    el.root.style.transform = `translate3d(${ax.toFixed(1)}px, ${ay.toFixed(1)}px, 0)`
    el.line.style.transform = `rotate(${Math.atan2(dy, dx).toFixed(4)}rad) scaleX(${Math.max(0, Math.hypot(dx, dy)).toFixed(1)})`
    el.label.style.transform = `translate3d(${(column - ax).toFixed(1)}px, ${dy.toFixed(1)}px, 0)`
  })
}

/** Callout registries, filled by the overlay's ref callbacks and read by the rigs. */
export const callouts: Record<string, (CalloutEl | undefined)[]> = {}

/** Mobile: object left, labels from x~258 on a 390 screen. Desktop: labels right of the object. */
export const layoutFor = (size: Size) =>
  size.width >= 900 ? { fx: 0.38, column: 0.78, maxW: 0.6 } : { fx: 0.34, column: 0.68, maxW: 0.6 }
