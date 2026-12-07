# Projects facts (verified from live sites + local source)

## Lucio Mior - "Inchiostro e Anima"
- URL: https://luciomior.eu
- IT: Sito editoriale per il poeta Lucio Mior: biografia, archivio poesie e libri, realizzato per un amico.
- EN: Editorial site for poet Lucio Mior: biography, poetry archive and books, built for a friend.
- Features: home with hero and author intro; "Poesie in evidenza" cards with date and excerpt; routes /, /biografia, /poesie, /poesie/:id, /libri, /attestati; nav items "Canzoni" and "Frasi & Immagini" marked "prossimamente"; static build, no login/API/DB (LucioLP README).
- Stack (package.json): React 18, Vite 6, Tailwind CSS 3, framer-motion 11, react-router-dom 7, embla-carousel-react, date-fns, lucide-react. Static deploy (Apache, .htaccess).
- Palette (computed): bg #0c0a09, text #ede8de, gold accent #cfab59, border/panel #2e2924, muted #aca391. Fonts: Playfair Display (headings), Inter (body); Cormorant Garamond loaded.

## Arcanorda
- URL: https://arcanorda.arcanorda-info.workers.dev/
- IT: Roguelike survivor co-op pixel 3D nel browser, creato con amici (hobby); UI in italiano.
- EN: Browser-based pixel-3D co-op roguelike survivor, built with friends as a hobby project; Italian UI.
- Features (home + CLAUDE.md): modes Avventura (ring map, beat guardians), Sopravvivenza (endless, boss every 10 min), Co-op (rooms up to 4 or join by code); character creator, custom moves with point-buy budget, pixel editor, armory, wheel of fortune, talents, missions (40), items, bestiary; hash routes (#/play, #/characters, ...).
- Stack (package.json): Preact 11 + @preact/signals, three.js 0.187, TypeScript, Vite 8, Vitest, Biome, Supabase (supabase-js), PeerJS 1.5.5, zod, idb-keyval, jsfxr; deployed on Cloudflare Workers.
- Palette (CSS :root): bg #17111f, bg-2 #221a2e, panel #2c2240, panel-2 #3a2d52, line #4e3d6c, text #efe6d8, muted #a898bd, accent amber #f2b544, accent-2 teal #5fd3b0, danger #e2575b, ok #7fd36a. Custom fonts "Arcanorda Titoli"/"Testo"; pixel look (2px borders, no rounding).
