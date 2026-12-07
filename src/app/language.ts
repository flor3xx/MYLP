import { useSyncExternalStore } from "react"
import type { Language } from "../data/translations"

const KEY = "mylp-language"
const listeners = new Set<() => void>()

function read(): Language {
  try {
    const stored = localStorage.getItem(KEY)
    if (stored === "it" || stored === "en") return stored
  } catch {
    // storage blocked: fall through to the default
  }
  return "it"
}

let current: Language = read()

export function setLanguage(language: Language) {
  current = language
  try {
    localStorage.setItem(KEY, language)
  } catch {
    // storage failures must never break the page
  }
  listeners.forEach((fn) => fn())
}

const subscribe = (fn: () => void) => {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

export function useLanguage(): Language {
  return useSyncExternalStore(subscribe, () => current, () => "it")
}
