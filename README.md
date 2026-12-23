# MYLP

Landing page di **Nicolò Florean**, sviluppatore. Una sequenza 3D guidata dallo scroll
(un telefono che si smonta, si rimonta e mostra i due progetti sullo schermo), poi "Come lavoro"
e contatti. IT ed EN.

Online: https://mylp-pi.vercel.app

## Stack

Vite 8, React 19, TypeScript 6, three.js con React Three Fiber, Lenis, CSS puro
(`src/styles/base.css`), font Archivo. Deploy statico su Vercel (`vercel.json`).

## Comandi

| Comando | Cosa fa |
| --- | --- |
| `npm install` | installa le dipendenze |
| `npm run dev` | dev server |
| `npm run lint` | oxlint |
| `npm run build` | type-check e build in `dist/` |
| `npm run preview` | serve la build |
| `art/phone-v3/build.sh` | rigenera `public/models/phone.glb` (servono Chromium, Node, Blender 5.3, font Inter) |

`?mode=full3d` e `?mode=fallback` forzano la versione 3D o quella statica.

Se cambi lo script inline in `index.html`, aggiorna il suo hash `sha256-` nella
`Content-Security-Policy` di `vercel.json`, altrimenti il browser lo blocca.

Architettura e regole: [AGENTS.md](./AGENTS.md). Direzione visiva:
[docs/design-direction-B.md](./docs/design-direction-B.md).
