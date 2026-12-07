import { useEffect, useRef } from "react"
import type { Project } from "../data/translations"

/** Fallback-mode still. Hides itself if the file is not there yet instead of showing a broken icon. */
export function Poster({ src, eager = false }: { src: string; eager?: boolean }) {
  return (
    <img
      className="poster"
      src={src}
      alt=""
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      onError={(e) => {
        e.currentTarget.hidden = true
      }}
    />
  )
}

/** Muted loop that only plays while at least a quarter of it is on screen. */
export function ProjectVideo({ media, label }: { media: Project["media"]; label: string }) {
  const ref = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const video = ref.current
    if (!video) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        // play() rejects when the file is missing or autoplay is blocked; the poster stays, which is fine.
        if (entry.isIntersecting) video.play().catch(() => {})
        else video.pause()
      },
      { threshold: 0.25 },
    )
    observer.observe(video)
    return () => observer.disconnect()
  }, [])

  return (
    <video ref={ref} className="poster" muted playsInline loop preload="none" poster={media.poster} aria-label={label}>
      <source src={media.webm} type="video/webm" />
      <source src={media.mp4} type="video/mp4" />
    </video>
  )
}
