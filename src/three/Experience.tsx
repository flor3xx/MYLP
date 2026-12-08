import { Environment, Lightformer } from "@react-three/drei"
import { Canvas } from "@react-three/fiber"
import Lenis from "lenis"
import "lenis/dist/lenis.css"
import { useEffect, useRef, useState } from "react"
import { projects } from "../data/copy/projects"
import BookScene from "./BookScene"
import { Director, FOV } from "./Director"
import PhoneScene from "./PhoneScene"
import RuneScene from "./RuneScene"

const [book, rune] = projects.it.items

// Dev-only: `?still` drops the page background and the overlay, to capture the fallback stills.
if (import.meta.env.DEV && new URLSearchParams(location.search).has("still")) document.documentElement.classList.add("still")

/** Studio light baked once into a small cube map: no HDR download, no per-frame cost. */
function Studio() {
  return (
    <Environment resolution={128} frames={1} environmentIntensity={0.45}>
      <Lightformer form="rect" intensity={1.5} position={[0, 4, 3]} scale={[6, 2, 1]} target={[0, 0, 0]} />
      <Lightformer form="rect" intensity={1.4} position={[-4, 1, 2]} scale={[1, 5, 1]} target={[0, 0, 0]} />
      <Lightformer form="rect" intensity={0.9} position={[4, 0.5, 1]} scale={[1, 4, 1]} target={[0, 0, 0]} />
      <Lightformer form="rect" intensity={0.8} color="#9fdfe6" position={[0, 1, -4]} scale={[6, 3, 1]} target={[0, 0, 0]} />
    </Environment>
  )
}

/** The canvas of the pinned sequence. Lives in the sticky stage; renders only while the stage is on screen. */
export default function Experience() {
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
        dpr={[1, 1.75]}
        frameloop={hidden || !visible ? "never" : "always"}
        camera={{ fov: FOV, near: 0.1, far: 60, position: [0, 0, 8] }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      >
        <Studio />
        <ambientLight intensity={0.5} />
        {/* Key from the side: on parts turned square to the camera its highlight falls outside the frame. */}
        <directionalLight position={[5, 3, 0.5]} intensity={1.6} />
        {/* Cool rim from behind, so dark edges separate from the night background. */}
        <directionalLight position={[-3, 2, -4]} intensity={1.2} color="#9fdfe6" />
        <Director />
        <PhoneScene />
        <BookScene url={book.model} />
        <RuneScene url={rune.model} />
      </Canvas>
    </div>
  )
}
