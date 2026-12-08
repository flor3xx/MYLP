import { useLoader } from "@react-three/fiber"
import { Component, Suspense, use, useMemo, type ComponentType, type ReactNode } from "react"
import type { Object3D } from "three"
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js"
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js"

export type RigProps = { root: Object3D }

const checks = new Map<string, Promise<boolean>>()

// Dev only: Vite dev answers unknown paths with index.html (200), so check the file exists first.
// In production the request goes straight out (one round trip less); a broken file hits the boundary.
function exists(url: string) {
  if (!import.meta.env.DEV) return Promise.resolve(true)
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
  // No Draco (CDN decoder); meshopt with the decoder bundled from three (inline wasm, no fetch).
  const { scene } = useLoader(GLTFLoader, url, (loader) => loader.setMeshoptDecoder(MeshoptDecoder))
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
