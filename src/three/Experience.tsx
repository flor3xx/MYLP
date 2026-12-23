import { Canvas } from "@react-three/fiber"
import Lenis from "lenis"
import "lenis/dist/lenis.css"
import { Suspense, useEffect, useRef, useState } from "react"
import { CustomToneMapping } from "three"
import { PHONE } from "../data/copy/projects"
import { Director, FOV } from "./Director"
import { Lens } from "./Lens"
import { useModel } from "./Model"
import PhoneScene from "./PhoneScene"

// Dev-only: `?still` drops the page background and the overlay, to capture the fallback stills.
const STILL = import.meta.env.DEV && new URLSearchParams(location.search).has("still")
if (STILL) document.documentElement.classList.add("still")

/** The phone and what needs it loaded: suspends until the model is here. */
function Stage({ rich }: { rich: boolean }) {
  const root = useModel(PHONE.model)
  return (
    <>
      <PhoneScene root={root} />
      <Lens dof={rich} root={root} />
    </>
  )
}

/** Desktop-class device: depth of field and shadows. Phones get neither. */
const isRich = () => matchMedia("(min-width: 900px) and (pointer: fine)").matches

/** Up to 1.75x, but never more than ~4 Mpx of drawing buffer on very large screens. */
const maxDpr = () => Math.max(1, Math.min(1.75, Math.sqrt(4e6 / (window.innerWidth * window.innerHeight))))

/** The canvas of the pinned sequence. Lives in the sticky stage; renders only while the stage is on screen. */
export default function Experience({ onFail }: { onFail: () => void }) {
  const host = useRef<HTMLDivElement>(null)
  const [rich] = useState(isRich)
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
        shadows={rich ? "percentage" : false}
        onCreated={({ gl }) => {
          const canvas = gl.domElement
          // R3F drops the context itself on unmount: only a loss while on screen is a failure.
          canvas.addEventListener("webglcontextlost", () => canvas.isConnected && onFail())
        }}
        frameloop={hidden || !visible ? "never" : "always"}
        camera={{ fov: FOV, near: 0.1, far: 60, position: [0, 0, 8] }}
        gl={{ antialias: true, alpha: STILL, powerPreference: "high-performance", toneMapping: CustomToneMapping }}
      >
        {!STILL && <color attach="background" args={["#070b14"]} />}
        <directionalLight
          name="key"
          position={[2.4, 3.4, 4.6]}
          intensity={1.5}
          castShadow={rich}
          shadow-mapSize={[1024, 1024]}
          shadow-radius={3}
          shadow-bias={-0.0004}
          shadow-normalBias={0.006}
          shadow-camera-left={-1.9}
          shadow-camera-right={1.9}
          shadow-camera-top={1.9}
          shadow-camera-bottom={-1.9}
          shadow-camera-near={1}
          shadow-camera-far={11}
        />
        {/* Cool rim from behind, so dark edges separate from the night background. */}
        <directionalLight position={[-3, 2, -4]} intensity={0.5} color="#b9d3ff" />
        <Director />
        <Suspense fallback={null}>
          <Stage rich={rich} />
        </Suspense>
      </Canvas>
    </div>
  )
}
