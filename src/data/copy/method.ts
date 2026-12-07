import type { Language, Translation } from "./types"

export const method: Record<Language, Translation["method"]> = {
  it: {
    eyebrow: "Metodo",
    title: "Come lavoro, in tre passi.",
    steps: [
      {
        title: "Capisco",
        copy: "Obiettivo, pubblico e cosa deve ottenere la pagina. Una call, poi ti dico cosa serve davvero.",
      },
      {
        title: "Progetto",
        copy: "Struttura e interfaccia definite in Penpot. Vedi il risultato prima che diventi codice.",
      },
      {
        title: "Costruisco e verifico",
        copy: "Sviluppo con attenzione a velocità e accessibilità, confronto il risultato col progetto e correggo.",
      },
    ],
  },
  en: {
    eyebrow: "Process",
    title: "How I work, in three steps.",
    steps: [
      {
        title: "Understand",
        copy: "Goal, audience, and what the page needs to achieve. One call, then I tell you what you really need.",
      },
      {
        title: "Design",
        copy: "Structure and interface defined in Penpot. You see the result before it becomes code.",
      },
      {
        title: "Build and verify",
        copy: "I develop with speed and accessibility in mind, compare the result with the design, and refine it.",
      },
    ],
  },
}
