import type { Language, Translation } from "./types"

export const method: Record<Language, Translation["method"]> = {
  it: {
    title: "Come lavoro",
    lead: "Smontare è la parte facile. Il lavoro vero è rimontare tutto perché funzioni, e lo faccio in tre passi.",
    steps: [
      { title: "Smonto", copy: "Una call per capire cosa fai e cosa deve succedere quando qualcuno apre il tuo sito. Se ne hai già uno, lo smontiamo insieme e vediamo cosa vale la pena tenere." },
      { title: "Disegno", copy: "Prima di scrivere codice disegno struttura e interfaccia, pezzo per pezzo. Le guardi con me, e solo dopo si prende in mano il cacciavite." },
      { title: "Rimonto", copy: "Rimetto insieme i pezzi, questa volta in codice. Lo tengo leggero e accessibile, e lo provo su un telefono vero prima di dirti che è pronto." },
    ],
  },
  en: {
    title: "How I work",
    lead: "Taking things apart is the easy part. The real work is putting it all back so it works, in three steps.",
    steps: [
      { title: "Take apart", copy: "A call to understand what you do and what should happen when someone opens your site. If you already have one, we pull it apart and keep what works." },
      { title: "Sketch", copy: "Before any code, I sketch structure and interface, piece by piece. We go through them together, and only then does the screwdriver come out." },
      { title: "Rebuild", copy: "I put the pieces back together, this time in code. I keep it light and accessible, and test it on a real phone before I tell you it's ready." },
    ],
  },
}
