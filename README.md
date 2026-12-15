# CLAYBOUND

**A Handmade Claymation-Inspired 2D Adventure Platformer**

CLAYBOUND is an original indie browser game crafted to feel like a physical polymer-clay stop-motion miniature brought to life. Guide **Pip**, a tiny sculpted clay adventurer, through **Whispering Hollow** to collect five glowing Forest Stars, solve an ancient boulder-and-rune cavern puzzle, uncover a hidden Golden Key, unlock the Ancient Gate, and step through the swirling lavender exit portal.

---

## Features

- **Handmade Polymer-Clay Aesthetic**: Procedurally sculpted HTML5 Canvas sprites and diorama tiles featuring organic hand-pinched silhouettes, directional warm studio lighting, visible polymer-clay fingerprints, clay mineral speckles, and stop-motion animation cadence (`8–12 FPS`) layered over miniature diorama parallax scenery.
- **Responsive 2D Platforming (Phaser 3 Arcade Physics)**: Smooth horizontal acceleration, coyote time, jump input buffering, variable jump height, squash-and-stretch clay physics, bouncy terracotta toadstools, moving enchanted platforms, wooden creek bridges, and camera follow.
- **Complete Miniature Forest Level (*Whispering Hollow*)**:
  - **Sunlit Meadow**: Friendly forest keeper NPC (**Bramble**) with multi-line dialogue and carved trail signboards.
  - **Toadstool Creek**: Rippling clay water, wooden plank bridges, bouncy mushrooms, and canopy moving platforms.
  - **Mossy Cavern**: Pushable clay boulder & terracotta pressure-plate puzzle that raises an ancient stone bridge and opens a hidden vine-curtain alcove holding the **Golden Key**.
  - **Canopy Steps & Ancient Gate Sanctuary**: Sculpted stone-and-clay Ancient Gate whose 5 arch sockets illuminate as stars are gathered, guarding the swirling lavender-and-gold **Exit Portal**.
- **Handcrafted Web Audio Soundscape**: Procedural Web Audio API synthesizer producing whimsical marimba/kalimba forest background music and pitch-varied sound effects (clay footsteps, jumps, mushroom boings, star chimes, key fanfare, dialogue chatter, boulder puzzle activation, gate unlock rumble, and victory music) with full mute support.
- **Responsive & Accessible Game Shell**: Custom sculpted clay SVG emblem, Play / How to Play / Credits / Pause / Level Complete overlays, keyboard navigation, and automatic touch controls on mobile viewports.

---

## Controls

| Action | Keyboard |
| :--- | :--- |
| Move Left / Right | `A` / `D` or `Left` / `Right` Arrow |
| Jump | `Space` (or `W` / `Up` Arrow) |
| Interact (Talk, Read Signs, Unlock Gate) | `E` |
| Pause / Resume | `Esc` or `P` |
| Toggle Audio Mute | `M` |

On touchscreens and narrow viewports, sculpted on-screen directional, jump, and interact buttons appear automatically during gameplay.

---

## Technology Used

- **TypeScript** — Strictly typed game simulation, decoupled progression logic, and React UI shell.
- **Phaser 3** (`Phaser.CANVAS` + **Arcade Physics**) — 2D platforming physics, collisions, moving platforms, tweens, camera tracking, and stop-motion sprite animations.
- **HTML5 Canvas** — Procedural polymer-clay texture sculptor stamping organic shapes, soft shading, thumbprint ridges, and speckles at boot.
- **React 19 + Tailwind CSS v4** — Decoupled handcrafted clay Game Shell (title screen, HUD perimeter clusters, dialogue tablet, pause & victory modals).
- **Web Audio API** — Zero-dependency procedural marimba/kalimba soundtrack and SFX engine.
- **Vite** — Fast development server and production bundling.
- **Node Test Runner (`node:test`)** — Deterministic unit tests covering game rules, gate unlocking, puzzle detection, and platforming jump feel.

---

## Installation Instructions

1. Ensure **Node.js 20+** and **npm** are installed.
2. Install project dependencies:

```bash
npm install
```

---

## Development Commands

Start the local development server on port `3000`:

```bash
npm run dev
```

Run TypeScript type-checking:

```bash
npm run lint
```

Run unit tests for decoupled game rules and physics helpers:

```bash
npx tsx --test src/game/gameState.test.ts
```

---

## Build and Deployment Instructions

Create an optimized production bundle in `dist/`:

```bash
npm run build
```

Preview the production build locally:

```bash
npm run preview
```

Deploy the generated `dist/` directory to any static hosting provider (Netlify, Vercel, Cloudflare Pages, GitHub Pages, or Cloud Run static container). Ensure root-relative asset paths (`dist/src/assets/...`) are preserved—the Vite build plugin automatically copies generated diorama assets into `dist/`.
