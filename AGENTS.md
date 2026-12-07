# Agent instructions

## What this project is

- Personal landing page for **Nicolò Florean**, a developer who builds landing pages,
  websites, web apps, and 3D & motion work. Branch `redesign-3d` turns it into a
  scroll-driven 3D page with a small portfolio of real projects.
- Stack: **Vite 8 + React 19 + TypeScript 6**, `oxlint`, plain CSS. 3D: `three`,
  `@react-three/fiber`, `@react-three/drei`. Scroll/motion: `gsap` + `ScrollTrigger`
  (`@gsap/react`), `lenis`. Analytics: `@vercel/analytics`. No router, backend, or CMS.
- Five acts as sections with ids: `#top` Hero, `#cosa-faccio` Services, `#progetti`
  Projects, `#metodo` Method, `#contatti` Contact.
- Visual direction is **not chosen yet**: `src/styles/base.css` is neutral placeholder
  styling. The old customizer / preferences system was removed.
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
  module store persisted in `localStorage` `mylp-language`), capabilities, Lenis,
  section progress and tilt; renders Nav + five sections + `<Analytics />`; mounts the
  lazy `three/Experience` chunk after idle, only in `full3d` mode.
- `src/app/useCapabilities.ts`: `{ webgl, reducedMotion, lowPower, mode }`, where
  `mode = full3d` only with WebGL, no reduced motion, and no low-power hint
  (`deviceMemory <= 4`, `hardwareConcurrency <= 4`, `saveData`). `?mode=full3d|fallback`
  forces a path for QA.
- `src/app/scroll.ts`: `useSmoothScroll` (Lenis driven by the GSAP ticker, off under
  reduced motion) and `useSectionProgress`, which creates one ScrollTrigger per
  `[data-progress="key"]` element and writes 0..1 into the plain object
  `sectionProgress[key]` (0 = element top at viewport bottom, 1 = bottom at viewport
  top). Scenes read it inside `useFrame`; no React state per frame.
- `src/hooks/useGyroTilt.ts`: writes `tiltTarget` (-1..1) from mouse (fine pointer) or
  `deviceorientation`; on iOS the hero shows an "Attiva movimento" button that calls
  `requestPermission()`.
- `src/three/`: `Experience` (fixed `<Canvas>`, `dpr [1, 1.75]`, frameloop `never`
  while the tab is hidden, tilt group, one `Act` per progress key), `Model` (HEAD
  check + `useGLTF(url, false, true)` with meshopt; missing or broken GLB falls back to
  a procedural placeholder with the same mesh names), `PhoneScene`, `BookScene`,
  `RuneScene`. Expected mesh names: phone `glass screen frame board battery back`;
  book `cover_front cover_back spine pages_0..5` (origins on spine); rune
  `shard_00..` + `core` (origins at shard centers).
- Fallback mode: no Canvas; sections show `/media/<slug>-poster.jpg` (hero
  `/media/hero-poster.jpg`) with CSS-only transitions. In `full3d` project media is a
  muted looping `<video preload="none">` that plays only while in view.
- Copy: one module per area in `src/data/copy/` (`nav`, `hero`, `services`,
  `projects`, `method`, `contact`), typed by `copy/types.ts`, aggregated by
  `translations.ts`. Every user-visible string exists in IT and EN.
- Contacts: `src/data/content.ts` (`CONTACTS`, `MAILTO`) — email, Instagram, GitHub
  only. No WhatsApp, no forms.
- Static media and models live in `public/media/` and `public/models/` and are
  referenced by root-absolute paths.

## Design rules

- Visual direction pending. Keep placeholder styling neutral until it is chosen.
- three / R3F / drei must stay in the lazy chunk; never import them from a module
  the initial bundle reaches.
- Respect `prefers-reduced-motion`: no Lenis, no 3D scene, content stays visible.
- No emoji, no fake dashboards, no logo walls, no invented numbers or social proof.

## Constraints

- Never invent clients, testimonials, metrics, pricing, locations, awards, or
  performance figures. The only projects are the two confirmed by Nicolò, in
  `src/data/copy/projects.ts` (Lucio Mior, Arcanorda).
- Keep the page bilingual (IT/EN) and keep real links only.
- 3D models, scroll animation (GSAP/Lenis) and Vercel Web Analytics are allowed.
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
