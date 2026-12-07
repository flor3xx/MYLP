# Agent instructions

## What this project is

- Personal landing page for **Nicolò Florean**, a developer who builds landing pages,
  websites, web apps, and 3D & motion work. Branch `redesign-3d` turns it into a
  scroll-driven 3D page with a small portfolio of real projects.
- Stack: **Vite 8 + React 19 + TypeScript 6**, `oxlint`, plain CSS. 3D: `three`,
  `@react-three/fiber`, `@react-three/drei`. Smooth scroll: `lenis` (3D path only). Analytics: `@vercel/analytics`. No router, backend, or CMS.
- Five acts as sections with ids: `#top` Hero, `#cosa-faccio` Services, `#progetti`
  Projects, `#metodo` Method, `#contatti` Contact.
- Visual direction: **B v2 "Esploso tecnico notturno"** (`docs/design-direction-B.md`),
  tokens and type in `src/styles/base.css`.
- Deploy target is **Vercel**, configured entirely by `vercel.json`.

## Commands

```bash
npm run lint      # oxlint
npm run build     # tsc -b && vite build -> typechecks, then builds to dist/
npm run dev       # Vite dev server (default http://localhost:5173)
npm run preview   # serves the production build locally
```

- `npm run build` runs `tsc -b` before Vite, so a type error fails the build. Use
  `npm run build`, not a bare `vite build`, when validating.
- `npm run lint` and `npm run build` are the only automated checks.
- `dist/` is generated and gitignored; never edit it.

## Architecture

- `src/App.tsx`: reads language (`src/app/language.ts`, a `useSyncExternalStore`
  module store persisted in `localStorage` `mylp-language`) and capabilities; renders
  Nav + five sections + `<Analytics />`; mounts the lazy `three/Experience` chunk after
  idle, only in `full3d` mode.
- `src/app/useCapabilities.ts`: `{ webgl, reducedMotion, lowPower, mode }`, where
  `mode = full3d` only with WebGL, no reduced motion, and no low-power hint
  (`saveData`, `deviceMemory <= 2`, `hardwareConcurrency <= 2`; 4-core phones get 3D).
  `?mode=full3d|fallback` forces a path for QA.
- Layout slots: every 3D object has a `[data-slot]` element (`hero`, `services`,
  `luciomior`, `arcanorda`) that reserves its room in the page. `three/stage.ts`
  measures slot rects on resize only, and each frame places the object into its slot
  (one fixed camera, objects move), derives scroll progress from the slot position, and
  writes the HTML callouts (dot, leader line, label) by transform. No React state per frame.
- `src/three/`: `Experience` (fixed `<Canvas flat>`, `dpr [1, 1.75]`, Lenis, callout
  overlay), `look.ts` (GLB materials replaced by name with the night-drawing look plus
  `EdgesGeometry` outlines), `Model` (HEAD check + `useGLTF(url, false, true)` with
  meshopt; procedural placeholder on failure), `PhoneScene` (hero copy assembles once on
  load, then explodes on scroll; a second copy explodes under the services title),
  `BookScene`, `RuneScene`.
- Fallback mode: no Canvas, no Lenis; the hero shows `/media/hero-poster.webp` (a capture
  of the exploded 3D phone: run the dev server, open `/?mode=full3d&poster` at 1440x900,
  screenshot the hero slot with a transparent background) with static CSS callouts whose
  anchors live in `components/Callouts.tsx`; project devices show the posters. In `full3d` project media is a
  muted looping `<video preload="none">` that plays only while in view.
- Copy: one module per area in `src/data/copy/` (`nav`, `hero`, `services`,
  `projects`, `method`, `contact`), typed by `copy/types.ts`, aggregated by
  `translations.ts`. Every user-visible string exists in IT and EN.
- Contacts: `src/data/content.ts` (`CONTACTS`, `MAILTO`) — email, Instagram, GitHub
  only. No WhatsApp, no forms.
- Static media and models live in `public/media/` and `public/models/` and are
  referenced by root-absolute paths.

## Design rules

- Cyan only for callout lines/dots, step numbers, the email and the primary CTA.
- Sentence case, no uppercase eyebrows, no arrows in buttons, no glows or gradients,
  no per-section entrance animations: the only orchestrated motion is the hero phone
  assembling on load; everything else is scroll-driven.
- three / R3F / drei must stay in the lazy chunk; never import them from a module
  the initial bundle reaches.
- Respect `prefers-reduced-motion`: no Lenis, no 3D scene, content stays visible.
- Project videos (`public/media/<slug>.mp4|webm`) are 390x844 phone captures.
- No emoji, no fake dashboards, no logo walls, no invented numbers or social proof.

## Constraints

- Never invent clients, testimonials, metrics, pricing, locations, awards, or
  performance figures. The only projects are the two confirmed by Nicolò, in
  `src/data/copy/projects.ts` (Lucio Mior, Arcanorda).
- Keep the page bilingual (IT/EN) and keep real links only.
- 3D models, smooth scroll (Lenis) and Vercel Web Analytics are allowed.
  Do not add other third-party scripts. Do not add SPA rewrites to `vercel.json`.
- Keep the site fast and accessible: the 3D path degrades to posters on weak devices.

## Deployment

- `vercel.json`: framework `vite`, `npm ci`, `npm run build`, output `dist`, immutable
  cache for `/assets/*`, and `X-Content-Type-Options`, `Referrer-Policy`,
  `Permissions-Policy` on every response.
- `vite.config.ts` uses `base: '/'`. Imported assets inherit it; never hardcode `/`
  paths for bundled files.
- Metadata: `index.html` carries the static Italian title, description, Open Graph,
  `theme-color`, and the Google Fonts links. Runtime language switching updates
  `<title>` and `<meta name="description">` from `copy.meta`.

## Design and motion are skill-driven

Before UI, layout, typography, color, or animation work, load and follow:

- `emil-design-eng` — UI polish, component design, animation decisions.
- `impeccable` — hierarchy, cognitive load, accessibility, states, responsive
  behavior.

When these skills disagree with a generic default, the skills win.

## Penpot is the design source of truth

- UI is designed and verified in **Penpot** through the `penpot` MCP server
  (configured globally outside this repo — never commit the `userToken`).
- Call `high_level_overview` first, then `penpot_api_info` for the API types before
  writing design code. Run operations with `execute_code`; capture boards with
  `export_shape` and compare them against the implementation.
- The plugin must be connected: open the file, then **File → MCP Server → Connect**.
  One browser tab owns MCP at a time and must stay active.
- Current file: `MYLP` (id `fd558256-f8c8-8184-8008-c0af0595637e`), page `Page 1`.
- Prefer read-only inspection first, and describe intended changes before applying
  them.

## Verification

1. `npm run lint`
2. `npm run build`
3. Browser pass at 1440, 768, 390, and 320px.
4. Keyboard pass: skip link, nav, language toggle, CTAs.
5. Check `?mode=full3d` and `?mode=fallback` in both languages, plus
   `prefers-reduced-motion: reduce` — content must stay visible.
6. Check the build output: three/R3F only in the lazy `Experience-*.js` chunk.
7. Confirm no dead links, no placeholder hrefs, and no invented claims.
