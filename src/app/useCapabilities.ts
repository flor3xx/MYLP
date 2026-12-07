import { useState } from "react"
import { usePrefersReducedMotion } from "../hooks/useInView"

export type RenderMode = "full3d" | "fallback"

type NavigatorHints = Navigator & {
  deviceMemory?: number
  connection?: { saveData?: boolean }
}

function detectWebgl(): boolean {
  try {
    const canvas = document.createElement("canvas")
    return Boolean(canvas.getContext("webgl2") ?? canvas.getContext("webgl"))
  } catch {
    return false
  }
}

function detectLowPower(): boolean {
  const nav = navigator as NavigatorHints
  return (
    (nav.deviceMemory !== undefined && nav.deviceMemory <= 4) ||
    (nav.hardwareConcurrency > 0 && nav.hardwareConcurrency <= 4) ||
    nav.connection?.saveData === true
  )
}

/**
 * What this device can afford. `mode` is `full3d` only with WebGL, no reduced
 * motion and no low-power hint; everything else gets posters + CSS transitions.
 */
export function useCapabilities() {
  const [hw] = useState(() => ({ webgl: detectWebgl(), lowPower: detectLowPower() }))
  const reducedMotion = usePrefersReducedMotion()
  // `?mode=full3d|fallback` forces a path for QA on any device.
  const forced = new URLSearchParams(location.search).get("mode")
  const auto: RenderMode = hw.webgl && !hw.lowPower && !reducedMotion ? "full3d" : "fallback"
  const mode: RenderMode = forced === "full3d" && hw.webgl ? "full3d" : forced === "fallback" ? "fallback" : auto
  return { ...hw, reducedMotion, mode }
}
