import type { Language, Translation } from "./types"

export const hero: Record<Language, Translation["hero"]> = {
  it: {
    eyebrow: "Nicolò Florean · Sviluppatore",
    title: "Siti che si fanno ricordare.",
    lead: "Costruisco siti, web app ed esperienze 3D: veloci, curate, pensate per chi le usa.",
    contactCta: "Parliamo del tuo progetto",
    moreCta: "Guarda i progetti",
    motionCta: "Attiva movimento",
  },
  en: {
    eyebrow: "Nicolò Florean · Developer",
    title: "Websites people remember.",
    lead: "I build websites, web apps and 3D experiences: fast, polished, made for the people who use them.",
    contactCta: "Let's talk about your project",
    moreCta: "See the projects",
    motionCta: "Enable motion",
  },
}
