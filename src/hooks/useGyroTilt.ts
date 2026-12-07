import { useEffect, useState } from "react"

/** Raw tilt target in -1..1 per axis. Scenes smooth toward it inside useFrame. */
export const tiltTarget = { x: 0, y: 0 }

type OrientationCtor = typeof DeviceOrientationEvent & {
  requestPermission?: () => Promise<"granted" | "denied">
}

const clamp = (v: number) => Math.max(-1, Math.min(1, v))

/**
 * Device orientation on touch devices, mouse parallax on fine pointers.
 * iOS needs `requestPermission()` from a user tap: `needsPermission` tells the
 * UI to show the "enable motion" button, `request` is its click handler.
 */
export function useGyroTilt(enabled: boolean) {
  const [env] = useState(() => {
    const ctor = typeof DeviceOrientationEvent === "undefined" ? undefined : (DeviceOrientationEvent as OrientationCtor)
    return {
      finePointer: window.matchMedia("(pointer: fine)").matches,
      hasOrientation: ctor !== undefined,
      askable: typeof ctor?.requestPermission === "function",
    }
  })
  const [granted, setGranted] = useState(!env.askable)

  useEffect(() => {
    tiltTarget.x = 0
    tiltTarget.y = 0
    if (!enabled) return

    if (env.finePointer) {
      const onMove = (e: PointerEvent) => {
        tiltTarget.x = (e.clientX / window.innerWidth) * 2 - 1
        tiltTarget.y = (e.clientY / window.innerHeight) * 2 - 1
      }
      window.addEventListener("pointermove", onMove, { passive: true })
      return () => window.removeEventListener("pointermove", onMove)
    }

    if (!env.hasOrientation || !granted) return
    const onOrient = (e: DeviceOrientationEvent) => {
      if (e.beta === null || e.gamma === null) return
      // ~45deg is how people hold a phone; ±30deg maps to the full range.
      tiltTarget.x = clamp(e.gamma / 30)
      tiltTarget.y = clamp((e.beta - 45) / 30)
    }
    window.addEventListener("deviceorientation", onOrient)
    return () => window.removeEventListener("deviceorientation", onOrient)
  }, [enabled, granted, env])

  const request = async () => {
    try {
      const result = await (DeviceOrientationEvent as OrientationCtor).requestPermission?.()
      setGranted(result === "granted")
    } catch {
      setGranted(false)
    }
  }

  return { needsPermission: enabled && env.askable && !env.finePointer && !granted, request }
}
