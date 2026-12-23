# Agent instructions

## What this project is

- Personal landing page for **Nicolò Florean**, a developer who builds landing pages,
  websites, web apps, and 3D & motion work. It is a
  scroll-driven 3D page with a small portfolio of real projects.
- Stack: **Vite 8 + React 19 + TypeScript 6**, `oxlint`, plain CSS. 3D: `three`,
  `@react-three/fiber` (no drei: the GLTF loader and meshopt decoder come from `three/addons`). Smooth scroll: `lenis` (3D path only). Analytics: `@vercel/analytics`. No router, backend, or CMS.
- One pinned scroll sequence (`#top`, `sections/Sequence.tsx`) with one 3D object, the phone:
  lights come up in the hero, a turn past the lenses, a cascade explode with screws and
  charging coil, four focused parts (glass, screen, board, battery = services), each on a
  "podium" in front of the dark, blurred rest, reassembly, Lucio Mior's site scrolling on the
  display, a full spin, Arcanorda's site scrolling, the phone leans back. Then two quiet
  sections: `#metodo` Method, `#contatti` Contact.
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
  DOM and the 3D: phone attitude tracks, explode, focus weights, what the display shows, beat
  opacities. `src/app/sequence.ts` measures the 1200svh track on resize, reads `progress` and
  writes the beat opacities on scroll (main bundle), and holds the callout DOM registry plus
  `writeCallout`. No React state per frame.
- Load path: `index.html` preloads `/media/phone-assembled.webp` (high priority) and
  `/models/phone.glb` (low priority) on the 3D path only. The still (lights low, framed like the
  first canvas frame) sits in the hero stage and fades out once `Lens` has warmed up every
  shader and drawn the phone (`.seq.is-live`). The project captures load only past progress 0.2.
- `src/three/` (lazy chunk):
  - `Experience`: Canvas in the sticky stage, Lenis, key and rim lights, the custom tone
    mapping (declared in `Lens`).
  - `Director`: damps progress, samples the timeline, brings the lights up, tracks the pointer
    for the lean, frames the camera per phase with mobile/desktop views.
  - `PhoneScene`: parts by node name (unknown names are skipped), springs, travel table, the
    focused part on its podium while the others dim, the topic callouts.
  - `Lens`: owns the render loop. Depth of field on desktop, shader warm-up, adaptive quality
    that only steps down (depth of field, shadows, pixel ratio). Its tone mapping is a shoulder
    that leaves colours under 0.76 untouched, so the night matches the CSS background.
  - `studio.ts`: procedural photo studio environment prefiltered with `PMREMGenerator`, no HDR
    download. `look.ts`: keeps GLB PBR materials, patches a few, per-part light. `screen.ts`:
    display shader, pages sliding and scrolling. `rig.ts`: shared per-frame state.
  - `Model`: `useLoader(GLTFLoader)` with the bundled meshopt decoder.
  A load error, a render crash or a lost WebGL context switches the page to the fallback mode
  (`app/Boundary.tsx`, `App.tsx`).
- Dev params: `?p=0.42` pins the progress, `&power=0` keeps the lights low, `?still` (dev
  server only) gives a transparent capture without background and overlay for the fallback
  stills (`/media/phone-assembled|phone-lit|phone-exploded|phone-luciomior|phone-arcanorda.webp`,
  1440x900 viewport, 720x900 clip around the phone, converted to WebP < 120KB), `?mode=` as above.
- Phone model: `art/phone-v3/build.sh` rebuilds `public/models/phone.glb` (budget 1.5 MB):
  `textures.html` drawn in Chromium, `build.py` in Blender 5.3 with AO bake, then gltf-transform
  with meshopt and WebP. `preview.py` renders Cycles previews.
- `public/media/{luciomior,arcanorda}-screen.jpg`: captures of the real sites, 780px wide, at
  most 4096px tall, scrolled on the phone's display.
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
- "Cinema da studio" (decided 2026-12-23): photographic light, reflections, shadows, depth of
  field, camera moves and one light-up when the page opens are allowed. Cyan glows, decorative
  gradients and particles are banned. The phone is dark titanium and unbranded.
- Sentence case (the main headline is the only uppercase text), no eyebrows, no arrows in
  buttons; apart from that light-up, no entrance animations; motion is scroll-driven (plus a
  slight idle sway and pointer lean).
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
- Keep the site fast and accessible: the 3D path degrades to stills on weak devices.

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
