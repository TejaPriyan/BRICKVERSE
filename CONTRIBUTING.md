# Contributing to BRICKVERSE

Thanks for contributing to **BRICKVERSE**!

## Local Setup
```bash
git clone https://github.com/TejaPriyan/BRICKVERSE.git
cd BRICKVERSE
npm install
npm run dev
```

## Project Layout
- `src/state.js` — Shared state, localStorage persistence, and constants
- `src/bricks.js` — Beveled `RoundedBoxGeometry` brick primitives and disposal helpers
- `src/world.js` — Hub Island, Neon Bay, vehicles, ocean, and ambient world
- `src/ui.js` — HUD, minimap, Journal, Shop, Map, Settings, Photo Studio, Minifig Customizer
- `src/modes/` — Free Build, Kit Mode, Share Codes, Drive/Race, Explore, Rides, Museum, Trophy, Workshop & Flagship sets
- `src/modes/puzzles/` — 6 modular puzzles (`sorter`, `blueprint`, `shape`, `bridge`, `stacker`, `shared`)
- `public/` — SEO, AEO, PWA icons, manifest, `robots.txt`, `sitemap.xml`, `llms.txt`

## Pull Request Checklist
1. Create a focused branch (`feat/...` or `fix/...`).
2. Keep new Workshop models pure-brick with clean geometry (`minY >= 0`, fit inside the 92×92 showroom stage, no z-fighting or floating parts).
3. Run `npm run build` and ensure zero errors before opening a PR.
4. Follow the [Code of Conduct](CODE_OF_CONDUCT.md).
