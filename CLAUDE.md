# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm install       # install dependencies
npm run dev       # dev server (Vite, hot reload)
npm run build     # production build to dist/
npm run preview   # preview the production build locally
npm run lint      # lint with oxlint
```

No test suite exists. Visual changes should be verified by running `npm run dev`.

## Architecture

Single-page React app built with Vite. All sections are composed in `src/App.jsx` and rendered in document order.

**Data layer** — `src/data/photos.js` is the single content file. It exports:
- `photos` — array used by both Carousel3D and Album
- `carouselPhotos` — first 10 photos (subset for the 3D carousel)
- `chapters` — flip-card data for the Story section
- `notes` — sticky-note data for LoveWall

**3D (Three.js)** — `src/components/HeartScene.jsx` uses `@react-three/fiber` and `@react-three/drei`. It renders inside a `<Canvas>` with a pointer-tracking camera rig (`Rig`), animated 3D hearts (extruded `THREE.Shape`), instanced petal particles, and `<Sparkles>`. `Carousel3D.jsx` is a separate Three.js canvas for the photo carousel.

**Ambient effects** — `src/components/Ambient.jsx` exports three overlay components: `<FallingPetals>` (CSS animation), `<CursorTrail>` (canvas overlay tracking mouse), and `<Loader>` (fade-out screen). These sit outside `<main>` in `App.jsx`.

**Synthesized music** — `src/components/loveTheme.js` generates a full looping music-box piece entirely via the Web Audio API (C–Am–F–G progression, 72 BPM). No audio files are needed. `MusicPlayer.jsx` calls `createLoveTheme()` and exposes play/pause UI.

**Particle burst** — `src/components/burst.js` exports a utility that fires a heart/petal confetti burst at a given DOM coordinate, used on interactive actions.

**Theming** — CSS custom properties at the top of `src/index.css` control the full color palette and font stack. No CSS modules or styled-components; all styles are global.

## Customisation

- **Photos:** drop files in `public/photos/`, then update `src: '/photos/...'` entries in `src/data/photos.js`.
- **Story chapters and wall notes:** edit the `chapters` and `notes` exports in `src/data/photos.js`.
- **Colors and fonts:** edit the CSS variables at the top of `src/index.css`.

## Deployment

Deployed to GitHub Pages at `soumyapandey.in` via `.github/workflows/`. The custom domain is set via `public/CNAME`. Vite `base` is `/` in `vite.config.js`.

## Linting

oxlint is configured in `.oxlintrc.json` with the `react` and `oxc` plugins. The two enforced rules are `react/rules-of-hooks` (error) and `react/only-export-components` (warn, constant exports allowed).
