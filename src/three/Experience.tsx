import { Environment, Lightformer } from "@react-three/drei"
import { Canvas, useFrame } from "@react-three/fiber"
import Lenis from "lenis"
import "lenis/dist/lenis.css"
import { useEffect, useRef, useState } from "react"
import { Vector3, type PointLight } from "three"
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

/**
 * Studio light baked once into a small cube map (no HDR download, no per-frame cost):
 * one large soft key, thin strips that run along the metal edges, a cool back panel.
 */
function Studio() {
  return (
    <Environment resolution={256} frames={1} environmentIntensity={1.1}>
      <Lightformer form="rect" intensity={2.4} position={[-3, 3, 4]} scale={[5, 5, 1]} target={[0, 0, 0]} />
      <Lightformer form="rect" intensity={5} position={[4, 0, 2]} scale={[0.25, 8, 1]} target={[0, 0, 0]} />
      <Lightformer form="rect" intensity={3} position={[-4.5, 0, 0.5]} scale={[0.25, 8, 1]} target={[0, 0, 0]} />
      <Lightformer form="rect" intensity={2} position={[0, 5, 0.5]} scale={[8, 0.3, 1]} target={[0, 0, 0]} />
      {/* Broad, faint panel behind the viewer: a soft sheen on anything glossy that faces the camera. */}
      <Lightformer form="rect" intensity={0.5} position={[0, 0.5, 6]} scale={[10, 6, 1]} target={[0, 0, 0]} />
      <Lightformer form="rect" intensity={0.8} color="#9fdfe6" position={[0, 1, -4]} scale={[6, 3, 1]} target={[0, 0, 0]} />
    </Environment>
  )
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
    l.intensity = 6 * Math.min(1, fsum + f.bookOut + f.runeOut)
  })
  return <pointLight ref={light} intensity={0} distance={6} decay={2} />
}
// Well off to the side: lights the part without a hotspot reflecting straight back at the camera.
const OFFSET = new Vector3(2.2, 1.4, 0.4)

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
        <ambientLight intensity={0.35} />
        <FocusLight />
        {/* Key from the side: on parts turned square to the camera its highlight falls outside the frame. */}
        <directionalLight position={[5, 3, 0.5]} intensity={1.6} />
        {/* Cool rim from behind, so dark edges separate from the night background. */}
        <directionalLight position={[-3, 2, -4]} intensity={1.2} color="#9fdfe6" />
        <Director />
        <PhoneScene />
        <BookScene url={book.model} />
        <RuneScene url={rune.model} />
        <Warmup />
      </Canvas>
    </div>
  )
}
