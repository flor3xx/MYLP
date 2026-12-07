import { Canvas } from "@react-three/fiber"
import Lenis from "lenis"
import "lenis/dist/lenis.css"
import { useEffect, useState } from "react"
import type { Callout, Translation } from "../data/translations"
import BookScene from "./BookScene"
import PhoneScene from "./PhoneScene"
import RuneScene from "./RuneScene"
import { CAMERA_POSITION, callouts, FOV, measureSlots } from "./stage"

/** HTML callouts for one act; the rig writes their transforms every frame through the registry. */
function CalloutSet({ id, items }: { id: string; items: readonly Callout[] }) {
  const set = (callouts[id] ??= [])
  return items.map((item, i) => (
    <div
      key={item.name}
      className="callout"
      style={{ opacity: 0 }}
      ref={(root) => {
        set[i] = root
          ? { root, line: root.children[1] as HTMLElement, label: root.children[2] as HTMLElement, shown: false }
          : undefined
      }}
    >
      <span className="callout__dot" />
      <span className="callout__line" />
      <span className="callout__label">
        <span className="callout__name">{item.name}</span>
        {item.sub && <span className="callout__sub">{item.sub}</span>}
      </span>
    </div>
  ))
}

export default function Experience({ copy }: { copy: Translation }) {
  const [hidden, setHidden] = useState(() => document.hidden)
  const [book, rune] = copy.projects.items

  useEffect(() => {
    const onChange = () => setHidden(document.hidden)
    document.addEventListener("visibilitychange", onChange)
    return () => document.removeEventListener("visibilitychange", onChange)
  }, [])

  // Smooth scroll only on the 3D path: it is what keeps the scroll-driven scenes fluid.
  useEffect(() => {
    const lenis = new Lenis({ autoRaf: true, anchors: true })
    return () => lenis.destroy()
  }, [])

  // Slots move when fonts load, the language changes or the window resizes: body size changes cover all three.
  useEffect(() => {
    measureSlots()
    const observer = new ResizeObserver(measureSlots)
    observer.observe(document.body)
    window.addEventListener("resize", measureSlots)
    return () => {
      observer.disconnect()
      window.removeEventListener("resize", measureSlots)
    }
  }, [copy])

  return (
    <>
      <div className="stage" aria-hidden="true">
        <Canvas
          flat
          dpr={[1, 1.75]}
          frameloop={hidden ? "never" : "always"}
          camera={{ fov: FOV, near: 1, far: 40, position: CAMERA_POSITION }}
          gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
          onCreated={({ camera }) => camera.lookAt(0, 0, 0)}
        >
          <ambientLight intensity={1.1} />
          <directionalLight position={[2, 6, 3]} intensity={1.4} />
          <PhoneScene />
          <BookScene url={book.model} progressKey={book.slug} />
          <RuneScene url={rune.model} progressKey={rune.slug} />
        </Canvas>
      </div>
      <div className="callouts" aria-hidden="true">
        <CalloutSet id="hero" items={copy.hero.callouts} />
        <CalloutSet id={book.slug} items={book.callouts} />
        <CalloutSet id={rune.slug} items={rune.callouts} />
      </div>
    </>
  )
}
