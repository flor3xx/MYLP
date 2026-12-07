import { useGLTF } from "@react-three/drei"
import { Component, Suspense, use, useMemo, type ComponentType, type ReactNode } from "react"
import type { Object3D } from "three"

export type RigProps = { root: Object3D }

const checks = new Map<string, Promise<boolean>>()

// HEAD first so a missing file never throws: Vite dev answers unknown paths with index.html (200).
function exists(url: string) {
  let check = checks.get(url)
  if (!check) {
    check = fetch(url, { method: "HEAD" }).then(
      (r) => r.ok && !(r.headers.get("content-type") ?? "").includes("text/html"),
      () => false,
    )
    checks.set(url, check)
  }
  return check
}

class Boundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}

function Loaded({ url, Rig }: { url: string; Rig: ComponentType<RigProps> }) {
  // No Draco (CDN decoder), meshopt on: export GLBs with gltfpack / meshopt.
  const { scene } = useGLTF(url, false, true)
  return <Rig root={scene} />
}

function Resolve({ url, placeholder, Rig }: ModelProps) {
  const ok = use(exists(url))
  const fallback = useMemo(() => <Rig root={placeholder()} />, [Rig, placeholder])
  return ok ? (
    <Boundary fallback={fallback}>
      <Loaded url={url} Rig={Rig} />
    </Boundary>
  ) : (
    fallback
  )
}

type ModelProps = {
  url: string
  /** Procedural stand-in with the same mesh names as the GLB, used when the file is missing or broken. */
  placeholder: () => Object3D
  Rig: ComponentType<RigProps>
}

/** Loads `url` and hands the scene graph to `Rig`; falls back to `placeholder()` so dev works without assets. */
export function Model(props: ModelProps) {
  return (
    <Suspense fallback={null}>
      <Resolve {...props} />
    </Suspense>
  )
}
