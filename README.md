# JUICEBOX

An interactive web animation workbench to explore, break, and remix **34 JS, CSS, SVG, spring physics, and sound design tricks** — 100% client-side with zero backend.

**Live:** https://juicebox.goodbran.com

![Juicebox Interactive Animation Workbench](docs/screenshot.png)

## What's Inside

- **34 Interactive Tricks** across 3 tracks:
  - **01 Particles & Motion Foundations (12)** — DOM lifecycles, containment, transforms, Bézier curves, polar trig, normalization & juice.
  - **02 SVG & Springs (12)** — Paths, `viewBox`, self-drawing strokes, real spring physics, CSS `linear()` & masks.
  - **03 Animation Design Craft & Sound (10)** — Boops, button scaling, squash & stretch, nested transforms, staggers & tactile Web Audio.
- **Live Workbench** — Real-time physics controls, `0.2×` slow-motion scrubbing, Naive vs. Trick comparison, reduced-motion simulation, and an inline CodeMirror sandbox.
- **5 Arcade Studios** — *Match That Curve!*, *PathStepper Studio*, *Spring → `linear()` Baker*, *Particle Chaos Lab*, and *Figma Swoop Builder*.
- **Utility Toolkit & Local Progress** — Copy-ready math/spring/sound helpers, `⌘K` instant search, light/dark themes, and `localStorage` progress tracking.

## Tech Stack

- **TypeScript + Vite** with `lit-html` and Tailwind CSS v4
- **CodeMirror 6** for the live code editor
- **Motion** & **Web Audio API** for physics and synthesized UI sound effects
- **Cloudflare Static Assets** (`cf` CLI) for zero-backend SPA deployment

## Getting Started

```bash
pnpm install
pnpm dev
```

### Scripts

| Command | Description |
| --- | --- |
| `pnpm dev` | Start local Vite dev server |
| `pnpm build` | Type-check and build production bundle |
| `pnpm preview` | Build and preview the production output |
| `pnpm test` | Run unit tests with Vitest |
| `pnpm deploy` | Type-check and deploy to Cloudflare |

## Author

Built by [Bran](https://goodbran.com/).
