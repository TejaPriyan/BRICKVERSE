# BRICKVERSE v1.0

[![CI](https://github.com/TejaPriyan/BRICKVERSE/actions/workflows/ci.yml/badge.svg)](https://github.com/TejaPriyan/BRICKVERSE/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-ffd54f.svg)](LICENSE)
[![Three.js](https://img.shields.io/badge/Three.js-0.188.0-000000.svg?logo=three.js)](https://threejs.org/)
[![Vite](https://img.shields.io/badge/Vite-8.4-646cff.svg?logo=vite&logoColor=white)](https://vite.dev/)

![BRICKVERSE Social Preview](public/og-image.png)

Original 3D toy-brick open world browser game built with **Vite 8** and **Three.js (`0.188.0`)**, featuring beveled `RoundedBoxGeometry` ABS bricks, 36 Mega Build Workshop models, step-by-step Free Build Kit Mode, URL-shareable build codes, 6 modular puzzles, Grand Prix ghost racing, and playable open-world rides.

- **Repository**: https://github.com/TejaPriyan/BRICKVERSE
- **Target Live URL**: https://brickverse.vercel.app/ *(Vercel deployment pending sign-in)*
- **AI / Search Index**: [`public/llms.txt`](public/llms.txt) · [`public/llms-full.txt`](public/llms-full.txt) · [`public/sitemap.xml`](public/sitemap.xml)

## Quick Start
```bash
git clone https://github.com/TejaPriyan/BRICKVERSE.git
cd BRICKVERSE
npm install
npm run dev      # http://127.0.0.1:5173
npm run build    # production bundle in dist/
npm run preview
```

## Features
- **Hub Island & Story Mode**: Restore the 6 jewels of *The Brick Crown* across Brix, Builder Bo, Puzzle Pip, Racer Rae, Neon Nina, and Mayor Max.
- **Memory Garden**: Simon-style brick memory game with combos, sequence replay, and difficulty levels.
- **Free Build Yard & Instruction Booklet Kit Mode**: Height-aware 3D sandbox with live ghost snap preview, red erase highlight, 13 piece types, 12 colors, grid toggle (`G`), 3 save slots, JSON export/import, **URL Shareable Build Codes (`#build=...`)**, **6 step-by-step ghost-slot Kits** (`Mini Eiffel Tower`, `Mini Taj Mahal`, `Mini Brick Man`, `Cozy Cottage`, `Castle Keep`, `Launch Rocket`), and Tower Physics Test.
- **Puzzle Park (6 Modular Puzzles)**: Blueprint Master (8 patterns), Missing Brick, Brick Sorter (`1/2/3` hotkeys + animated conveyor), Bridge Builder (5 levels), Shape Challenge (6 levels), and **Tower Stacker** (3D timing game).
- **Grand Prix Racing & Neon Bay**: Frame-rate independent physics, 3-2-1-GO countdown, glowing checkpoint gates, **PB Ghost Car Replay** with live distance split, boost pads, ramps, rivals, **Supercar / Kart / Monster Truck** vehicle styles, horn (`H`), headlights/brake lights, speedometer/nitro HUD, compass, taxi fares, Neon Bay beach city, and **smooth virtual thumbstick**.
- **Playable Open-World Rides**: Drive the **Express Train** around the ocean monorail loop, sail the **Pirate Ship** freely across the sea, or fly the **Prop Plane** through 10 golden sky rings.
- **3rd-Person Minifig & 1st-Person Explorer (`C` toggle, `V` fly)**: Play as your customized animated brick avatar (swinging arms & legs) or switch to 1st-person anytime, with coyote time & jump buffer, optional pointer-lock (`P`), interact prompts (`E`), and Mega Build interiors.
- **Mega Build Workshop (36 Pure-Brick Models)**:
  - **20 Ultra-Flagship Collector Sets**: Eiffel Tower, Great Wall of China, Brick Man Statue, Modular Café Building, Taj Mahal, Roman Colosseum, Statue of Liberty, Big Ben & Parliament, Himeji Pagoda, Tower Bridge *(animated)*, RMS Titanic, Grand Ferris Wheel *(animated)*, Pyramid & Sphinx, Cliffside Villa, Greek Parthenon, T-Rex Museum Hall, Roller Coaster Park *(animated)*, Saturn V Gantry, Venice Grand Canal, and Star Freighter Bay.
  - **15 Classic Models + Brick Crown**: Supercar, Castle, Spaceship, Giant Robot, Prop Plane, Helicopter, Dragon, Pirate Ship, Express Train, Lighthouse, Moon Rocket, Space Station, Grand Castle, Mega Skyscraper, Mega Metropolis (100k+ instanced bricks), and the Story Finale Brick Crown.
  - Includes **Studio Showroom**, **Skip Assembly**, **Exploded View**, **Interactive Build Guide Slider**, **Body Colorizer**, **Walk Inside**, **Museum District Placement**, and **Unlock All Sets** showcase toggle in Settings.
- **Museum District Island**: Permanently display any 4 Workshop models on rotating showcase pedestals.
- **Trophy Room & Minifig Customizer**: 10 trophies matching all 10 missions, 8 achievements, Brick Crown pedestal, and live rotating custom minifig avatar.
- **Photo Studio, Weather & Journal**: HUD-free photo studio with FOV slider & 4 filters, **Clear / Golden / Rain / Snow** weather, **Auto / Day / Sunset / Night** lighting, **Daily Challenges**, and **Stats** tab.

## Controls
| Action | Control |
| --- | --- |
| Orbit / Zoom / Interact | Drag · Scroll / Pinch · Tap buildings or characters |
| Move / Drive | `WASD` or Arrow keys (or virtual thumbstick on mobile) |
| Jump | `Space` |
| Toggle 3rd-Person / 1st-Person | `C` |
| Toggle Free-Fly | `V` |
| Interact / Pointer Lock / Horn | `E` / `P` / `H` |
| Free Build Grid / Sorter Bins | `G` / `1`, `2`, `3` |
| Keyboard Shortcuts Overlay | `?` |

## SEO, GEO, AEO & PWA
- Complete metadata in [`index.html`](index.html): canonical URL, `hreflang`, Open Graph (`1200×630` PNG), Twitter Card, and JSON-LD `@graph` (`WebSite`, `VideoGame`, `BreadcrumbList`, `HowTo`, `FAQPage`).
- Search & AI answer-engine discovery: [`public/robots.txt`](public/robots.txt) (search + AI crawlers allowed), [`public/sitemap.xml`](public/sitemap.xml) (with image extension), [`public/llms.txt`](public/llms.txt), and [`public/llms-full.txt`](public/llms-full.txt).
- Installable web app metadata: [`public/manifest.webmanifest`](public/manifest.webmanifest), `favicon.svg`, `apple-touch-icon.png`, `icon-192.png`, and `icon-512.png`.
- Security & cache headers + clean SPA rewrites in [`vercel.json`](vercel.json).

## FAQ
**Is BRICKVERSE free to play without downloads?**
Yes. BRICKVERSE is completely free, open-source (MIT), runs directly in modern WebGL browsers with no sign-up, and saves progress in localStorage.

**How do Shareable Build Codes work?**
Free Build creations encode into compact `#build=...` URL fragments that friends can open directly in their browser with zero backend required.

**Can I view all 20 Ultra-Flagship models right away?**
Yes. Open Settings in-game and toggle **Unlock All Sets** to inspect every Workshop model immediately.

## Deploy to Vercel
This repository includes [`vercel.json`](vercel.json) pre-configured for Vite static output (`dist/`). Connect `TejaPriyan/BRICKVERSE` in Vercel or run:
```bash
npx vercel --prod
```

## Contributing & License
Contributions are welcome — see [CONTRIBUTING.md](CONTRIBUTING.md), [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md), and [SECURITY.md](SECURITY.md). Licensed under the [MIT License](LICENSE).
