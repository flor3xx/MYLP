# Agent instructions

## What this project is

- Personal landing page for **Nicolò Florean**, a developer who builds landing pages,
  websites, web apps, and 3D & motion work. Branch `redesign-3d` turns it into a
  scroll-driven 3D page with a small portfolio of real projects.
- Stack: **Vite 8 + React 19 + TypeScript 6**, `oxlint`, plain CSS. 3D: `three`,
  `@react-three/fiber` (no drei: the GLTF loader and meshopt decoder come from `three/addons`). Smooth scroll: `lenis` (3D path only). Analytics: `@vercel/analytics`. No router, backend, or CMS.
- One pinned scroll sequence (`#top`, `sections/Sequence.tsx`): hero, the phone exploding,
  four focused parts (services), the phone reassembling, the book (Lucio Mior) and the rune
  (Arcanorda) coming out of it. Then two quiet sections: `#metodo` Method, `#contatti` Contact.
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
  Nav + five sections + `<Analytics />`; mounts the lazy `three/Experience` chunk right after
  the first paint, only in `full3d` mode.
- `src/app/useCapabilities.ts`: `{ webgl, reducedMotion, lowPower, mode }`, where
  `mode = full3d` only with WebGL, no reduced motion, and no low-power hint
  (`saveData`, `deviceMemory <= 2`, `hardwareConcurrency <= 2`; 4-core phones get 3D).
  `?mode=full3d|fallback` forces a path for QA.
- Timeline: `src/app/timeline.ts` is a pure function of scroll progress (0..1) shared by the
  DOM and the 3D: phase windows, beat opacities, focus weights. `src/app/sequence.ts` measures
  the 900svh track on resize, writes `progress` and the beat opacities on scroll (main bundle),
  and holds the callout DOM registry plus `writeCallout`/`writeColumn`. No React state per frame.
- Load path: `index.html` preloads `/media/phone-assembled.webp` (high priority) and
  `/models/phone.glb` (low priority) on the 3D path only. The still sits in the hero stage, framed
  like the 3D phone, and fades out once the phone rig has drawn its first frame (`.seq.is-live`).
  Book and rune GLBs load only past progress 0.35. `Warmup` draws each model once more (and in its
  dimmed state) a few frames after it appears, one model at a time, so no shader stalls later.
- `src/three/` (lazy chunk): `Experience` (Canvas in the sticky stage, Lenis, a studio environment
  of light panels prefiltered with `PMREMGenerator`, no HDR download), `Director` (damps progress, samples the timeline, frames
  the camera per phase with mobile/desktop views), `PhoneScene` (parts by node name; missing
  parts skipped; explode by depth order; focused part slides out, turns to the viewer, others
  dim; writes the topic callout), `BookScene`, `RuneScene` (writes the rune callouts), `look.ts`
  (keeps GLB PBR materials, patches glass/screen/book/rune and a few metals; per-part dimming),
  `Model` (`useLoader(GLTFLoader)` with the bundled meshopt decoder; HEAD check and placeholder
  in dev only). A load error, a render crash or a lost WebGL context switches the page to the
  fallback mode (`app/Boundary.tsx`, `App.tsx`).
- Dev params: `?p=0.42` pins the progress, `?still` drops background and overlay to capture the
  fallback stills (`/media/phone-assembled|phone-exploded|book-open|rune-shattered.webp`,
  1440x900 viewport, 720x900 clip around the object, transparent, converted to WebP < 120KB).
- Fallback mode (`sections/Fallback.tsx`): no Canvas, no Lenis, no pinning: hero still, the four
  topics as a list, the two projects with their stills, then method and contact.
- Copy: one module per area in `src/data/copy/` (`nav`, `hero`, `services` = the four
  phone topics, `projects`, `method`, `contact`), typed by `copy/types.ts`, aggregated by
  `translations.ts`. Every user-visible string exists in IT and EN.
- Contacts: `src/data/content.ts` (`CONTACTS`, `MAILTO`) — email, Instagram, GitHub
  only. No WhatsApp, no forms.
- Static media and models live in `public/media/` and `public/models/` and are
  referenced by root-absolute paths.

## Design rules

- One font family, Archivo (see `docs/design-direction-B.md`). Cyan only for the focus
  callout dot and line and the keyboard focus ring; the primary button is ink on night.
- Sentence case (the main headline is the only uppercase text), no eyebrows, no arrows in
  buttons, no glows or gradients, no entrance animations; motion is scroll-driven.
- Never more than one callout set on screen; one idea at a time.
- three / R3F must stay in the lazy chunk; never import them from a module
  the initial bundle reaches.
- Respect `prefers-reduced-motion`: no Lenis, no 3D scene, content stays visible.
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
  `Permissions-Policy` and a `Content-Security-Policy` on every response (it pins the hash of
  the inline script in `index.html`: update it when the script changes), plus a one-day cache for
  `/models/*` and `/media/*`.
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
