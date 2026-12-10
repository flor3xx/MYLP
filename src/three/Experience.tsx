import { Canvas, useFrame, useThree } from "@react-three/fiber"
import Lenis from "lenis"
import "lenis/dist/lenis.css"
import { useEffect, useRef, useState } from "react"
import { Color, DoubleSide, Mesh, MeshBasicMaterial, PlaneGeometry, PMREMGenerator, Scene, Vector3, type PointLight } from "three"
import { projects } from "../data/copy/projects"
import BookScene from "./BookScene"
import { Director, FOV } from "./Director"
import { rig } from "./rig"
import { Warmup } from "./Warmup"
import PhoneScene from "./PhoneScene"
import RuneScene from "./RuneScene"

const [book, rune] = projects.it.items

// Dev-only: `?still` drops the page background and the overlay, to capture the fallback stills.
if (import.meta.env.DEV && new URLSearchParams(location.search).has("still")) document.documentElement.classList.add("still")

// Light panels of the studio: [intensity, color, position, size]. Same idea as drei's Lightformer,
// without pulling drei (and its HDR/EXR/gain-map loaders) into the chunk.
const PANELS: [number, string, [number, number, number], [number, number]][] = [
  [2.4, "#ffffff", [-3, 3, 4], [5, 5]], // large soft key
  [5, "#ffffff", [4, 0, 2], [0.25, 8]], // edge strips
  [3, "#ffffff", [-4.5, 0, 0.5], [0.25, 8]],
  [2, "#ffffff", [0, 5, 0.5], [8, 0.3]],
  [0.5, "#ffffff", [0, 0.5, 6], [10, 6]], // faint panel behind the viewer: sheen on glossy faces
  [0.8, "#9fdfe6", [0, 1, -4], [6, 3]], // cool back panel
]

/** Studio light prefiltered once into the scene environment: no HDR download, no per-frame cost. */
function Studio() {
  const gl = useThree((s) => s.gl)
  const scene = useThree((s) => s.scene)
  useEffect(() => {
    const studio = new Scene()
    const plane = new PlaneGeometry(1, 1)
    for (const [intensity, color, position, [w, h]] of PANELS) {
      const panel = new Mesh(plane, new MeshBasicMaterial({ color: new Color(color).multiplyScalar(intensity), side: DoubleSide }))
      panel.position.set(...position)
      panel.scale.set(w, h, 1)
      panel.lookAt(0, 0, 0)
      studio.add(panel)
    }
    const pmrem = new PMREMGenerator(gl)
    const target = pmrem.fromScene(studio, 0.02)
    scene.environment = target.texture
    scene.environmentIntensity = 1.1
    pmrem.dispose()
    plane.dispose()
    studio.traverse((o) => o instanceof Mesh && (o.material as MeshBasicMaterial).dispose())
    return () => {
      scene.environment = null
      target.dispose()
    }
  }, [gl, scene])
  return null
}

/** Book and rune load only once the visitor is well into the sequence, never on the way to the first phone. */
function LateProjects() {
  const [go, setGo] = useState(false)
  useFrame(() => {
    if (!go && rig.p > 0.35) setGo(true)
  })
  return go ? (
    <>
      <BookScene url={book.model} />
      <RuneScene url={rune.model} />
    </>
  ) : null
}

/** A soft light that rides with the camera target, so whatever is in focus is lit from the front. */
function FocusLight() {
  const light = useRef<PointLight>(null)
  useFrame(() => {
    const l = light.current
    if (!l) return
    const f = rig.frame
    let fsum = 0
    for (const w of f.focus) fsum += w
    l.position.copy(rig.target).add(OFFSET)
    l.intensity = 9 * Math.min(1, fsum + f.bookOut + f.runeOut)
  })
  return <pointLight ref={light} intensity={0} distance={6} decay={2} />
}
// Well off to the side: lights the part without a hotspot reflecting straight back at the camera.
const OFFSET = new Vector3(2.2, 1.4, 0.4)

/** Up to 1.75x, but never more than ~4 Mpx of drawing buffer on very large screens. */
const maxDpr = () => Math.max(1, Math.min(1.75, Math.sqrt(4e6 / (window.innerWidth * window.innerHeight))))

/** The canvas of the pinned sequence. Lives in the sticky stage; renders only while the stage is on screen. */
export default function Experience({ onFail }: { onFail: () => void }) {
  const host = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(true)
  const [hidden, setHidden] = useState(() => document.hidden)

  useEffect(() => {
    const onChange = () => setHidden(document.hidden)
    document.addEventListener("visibilitychange", onChange)
    return () => document.removeEventListener("visibilitychange", onChange)
  }, [])

  useEffect(() => {
    const el = host.current?.closest(".seq")
    if (!el) return
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting))
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  // Smooth scroll only on the 3D path: it is what keeps the scroll-driven sequence fluid.
  useEffect(() => {
    const lenis = new Lenis({ autoRaf: true, anchors: true })
    return () => lenis.destroy()
  }, [])

  return (
    <div ref={host} className="seq__gl" aria-hidden="true">
      <Canvas
        dpr={[1, maxDpr()]}
        onCreated={({ gl }) => {
          const canvas = gl.domElement
          // R3F drops the context itself on unmount: only a loss while on screen is a failure.
          canvas.addEventListener("webglcontextlost", () => canvas.isConnected && onFail())
        }}
        frameloop={hidden || !visible ? "never" : "always"}
        camera={{ fov: FOV, near: 0.1, far: 60, position: [0, 0, 8] }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      >
        <Studio />
        <ambientLight intensity={0.35} />
        <FocusLight />
        {/* Key from the side: on parts turned square to the camera its highlight falls outside the frame. */}
        <directionalLight position={[5, 3, 0.5]} intensity={1.6} />
        {/* Cool rim from behind, so dark edges separate from the night background. */}
        <directionalLight position={[-3, 2, -4]} intensity={1.2} color="#9fdfe6" />
        <Director />
        <PhoneScene />
        <LateProjects />
        <Warmup />
      </Canvas>
    </div>
  )
}
