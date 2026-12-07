import { Canvas, useFrame, useThree } from "@react-three/fiber"
import { useEffect, useRef, useState, type ReactNode } from "react"
import { MathUtils, type Group } from "three"
import { sectionProgress } from "../app/scroll"
import { projects } from "../data/copy/projects"
import { tiltTarget } from "../hooks/useGyroTilt"
import BookScene from "./BookScene"
import PhoneScene from "./PhoneScene"
import RuneScene from "./RuneScene"

const [book, rune] = projects.it.items

/** Shows its scene only while the matching `[data-progress]` element is on screen. */
function Act({ id, children }: { id: string; children: ReactNode }) {
  const ref = useRef<Group>(null)
  const wide = useThree((s) => s.viewport.aspect > 1)

  useFrame(() => {
    const p = sectionProgress[id] ?? (id === "top" ? 0.5 : 0)
    if (ref.current) ref.current.visible = p > 0 && p < 1
  })

  // Copy sits left on wide screens, so the object moves right; on phones it stays centered behind the text.
  return (
    <group ref={ref} position={[wide ? 1.6 : 0, 0, 0]}>
      {children}
    </group>
  )
}

/** Smoothly follows the gyro / mouse target. */
function Tilt({ children }: { children: ReactNode }) {
  const ref = useRef<Group>(null)
  useFrame((_, delta) => {
    const g = ref.current
    if (!g) return
    g.rotation.y = MathUtils.damp(g.rotation.y, tiltTarget.x * 0.3, 4, delta)
    g.rotation.x = MathUtils.damp(g.rotation.x, tiltTarget.y * 0.2, 4, delta)
  })
  return <group ref={ref}>{children}</group>
}

export default function Experience() {
  const [hidden, setHidden] = useState(() => document.hidden)

  useEffect(() => {
    const onChange = () => setHidden(document.hidden)
    document.addEventListener("visibilitychange", onChange)
    return () => document.removeEventListener("visibilitychange", onChange)
  }, [])

  return (
    <div className="stage" aria-hidden="true">
      <Canvas
        dpr={[1, 1.75]}
        frameloop={hidden ? "never" : "always"}
        camera={{ position: [0, 0, 7], fov: 35 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      >
        <ambientLight intensity={0.7} />
        <directionalLight position={[3, 4, 5]} intensity={1.6} />
        <Tilt>
          <Act id="top">
            <PhoneScene />
          </Act>
          <Act id={book.slug}>
            <BookScene url={book.model} progressKey={book.slug} />
          </Act>
          <Act id={rune.slug}>
            <RuneScene url={rune.model} progressKey={rune.slug} />
          </Act>
        </Tilt>
      </Canvas>
    </div>
  )
}
