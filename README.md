# Broadcom ISG Sales Studio (`isg-Portfolio`)

Standalone, GitHub-Pages-ready **Interactive Portfolio Map & 3D Elevator Pitch Web App** for the Broadcom **Infrastructure Software Group (ISG)** team.

## Key Features

- **Interactive ISG Broadcom Portfolio Map (`#/portfolio`):**
  - Clean, slide-faithful architectural overview of all **30 official Broadcom ISG products** across all **5 Pillars** (*Security, Data Layer, Platform, Networking, Infrastructure: Open & Mainframe*) plus the **SILICON** foundation bar and **7 Business Divisions** (`VCF`, `AOD`, `ANS`, `TNZ`, `IMS`, `MSD`, `ESG`).
  - **1-Click Product Deep-Links:** Click any of the 30 product tiles to jump straight to its Pillar tab, scrolling directly to its full technical breakdown, business impact, and "When to Pitch" sales cue.
  - Live product search & interactive Division Legend filtering.
- **5 Expanded Pillar Deep-Dive Pages + SE Explainer Videos (`#/pillar/<id>`):**
  - Complete coverage of all 30 official slide products (10 in Infrastructure Open & Mainframe, 5 in Networking, 5 in Platform, 5 in Data Layer, 5 in Security).
  - Playable SE Explainer Videos with chapter markers, live captions, `en-US` voice synthesis, and full interactive transcripts.
- **Elevator Pitch Panic! (`#/elevator` — 3D Panoramic Glass Lift):**
  - Solo Ground-Floor Lobby Intro with **SE Alex**, animated C-Level Executive walk-in/walk-out per floor, zero-scroll 10-card Pitch Deck inside the 3D HUD, and **2 full 5-floor cross-pillar scenario sets** escalating from **2 → 3 → 3 → 4 → ALL 5 Pillars** up to the `$50M` Penthouse Boardroom.

## Local Development

```bash
npm install
npm run dev
```

## Tests & Production Build

```bash
npm test
npm run build
```

## GitHub Pages Deployment

Configured with `base: './'` in `vite.config.ts`, `public/.nojekyll`, and hash routing (`#/...`) so all routes work on GitHub Pages without 404 errors.
