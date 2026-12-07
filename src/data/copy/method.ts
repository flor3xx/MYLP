import type { Language, Translation } from "./types"

export const method: Record<Language, Translation["method"]> = {
  it: {
    title: "Come lavoro",
    steps: [
      { title: "Capisco", copy: "Una call per capire obiettivo e pubblico." },
      { title: "Progetto", copy: "Struttura e interfaccia, prima di scrivere codice." },
      { title: "Costruisco", copy: "Veloce, accessibile, provato su un telefono vero." },
    ],
  },
  en: {
    title: "How I work",
    steps: [
      { title: "Understand", copy: "A call to understand the goal and the audience." },
      { title: "Design", copy: "Structure and interface, before writing any code." },
      { title: "Build", copy: "Fast, accessible, tested on a real phone." },
    ],
  },
}
