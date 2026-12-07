# Backlog — Broadcom ISG Sales Studio (`isg-Portfolio`)

Eigenständige GitHub-Pages-Web-App für das Broadcom **Infrastructure Software Group (ISG)** Sales-Team: modernes virtuelles Büro mit interaktiver Whiteboard-Session, Solutions-Engineer-Coaching und 5 Pillar-Unterseiten inkl. SE-Erklärvideo.

---

## Arbeitspakete

### [x] BL-01 — Projekt-Setup, `base: './'`, Hash-Routing & GitHub-Pages-Konfiguration
- **Priorität:** `P0`
- **Beschreibung:** Eigenständiges Repository `isg-Portfolio` (völlig unabhängig von `SeaScript`) mit Vite, React, TypeScript (Strict) und Vitest aufsetzen. Relative Asset-Pfade und Hash-/State-Routing sicherstellen, damit GitHub Pages ohne 404-Fehler funktioniert.
- **Akzeptanzkriterien:**
  - `package.json`, `tsconfig.json`, `tsconfig.app.json`, `vite.config.ts` (mit `base: './'`) und `public/.nojekyll` existieren.
  - `.github/workflows/deploy.yml` baut und deployt `dist/` für GitHub Pages.
  - Eigenes Branding (**Broadcom ISG Sales Studio**), eigenes Favicon und `README.md` sind vorhanden; keinerlei `SeaScript`-Referenzen.
  - `npm run build` erzeugt in `dist/index.html` ausschließlich relative Pfade (`./...`).

### [x] BL-02 — Design-System & Lerncouch-inspiriertes App-Shell-Layout
- **Priorität:** `P0`
- **Beschreibung:** Modernes, freundliches, klares Lern-/Coaching-Layout angelehnt an `deinelerncouch.de` (kein 80s/90s-Retro-Stil, kein Shooter, kein Jenga-Turm) mit Nachtblau-Topbar (`#1d1f33`), warmem Coaching-Orange (`#ff7a1a`), hellen Papier-Karten (`#ffffff` auf `#f4f5f8`), Dark Mode, responsiver Sidebar-Navigation und WCAG-Barrierefreiheit.
- **Akzeptanzkriterien:**
  - CSS-Design-Tokens (`theme.css`, `app.css`) inkl. Light/Dark-Theme-Umschaltung (`isg-theme` in `localStorage`) und `prefers-reduced-motion`-Unterstützung.
  - Top-Header (`HeaderBar`) mit Logo, Fortschritts-Badge, Hilfe-Dialog und Pillar-Navigations-Pills (`Virtuelles Büro` + 5 Pillars).
  - Linke Fortschritts-Sidebar (`Sidebar`) auf Desktop und Slide-in-Drawer auf Mobil/Tablet (`< 1024px`).
  - Skip-Link, `:focus-visible`-Ringe und semantische Landmarks (`<header>`, `<nav>`, `<main>`, `<aside>`, `<footer>`).

### [x] BL-03 — Domänenmodell & Broadcom-ISG-Inhaltsdaten
- **Priorität:** `P0`
- **Beschreibung:** Typisiertes Datenmodell und fundierte Broadcom-ISG-Inhalte für alle 5 Pillars, 10 Produktbausteine, 5 Kundenanforderungen (inkl. Soll-Stacks und Konflikt-Begründungen) sowie vollständige SE-Videoskripte mit Kapitelmarken.
- **Akzeptanzkriterien:**
  - Alle 5 Kundenanforderungen bilden exakt die Ziel-Stacks ab:
    1. Infrastructure: `VMware Cloud Foundation (VCF)` + `Mainframe WatchTower / AIOps & DevX`
    2. Networking: `VMware NSX & Avi Load Balancer` + `Brocade Fibre Channel SAN (FC SAN) & SANnav`
    3. Platform: `VMware Tanzu Platform` + `Automic Automation, Clarity & Layer7 API Management`
    4. Data Layer: `AI-Ready Data Foundations / Tanzu Data` + `VMware Live Recovery & Mainframe Data Management`
    5. Security: `Symantec (ZTNA, DLP, CBX)` + `AgentMinder & TrueSource`
  - Alle 5 Pillars enthalten detaillierte Produktbeschreibungen auf Basis öffentlicher Broadcom-Informationen.
  - Jedes der 5 SE-Erklärvideos besitzt 4 Kapitel inkl. Kapitelmarken und vollständigem deutschem Skript, das am Ende die konkrete Kundenanforderung und Lösung erklärt.

### [x] BL-04 — Interaktives Virtuelles Büro (`OfficeFloorplan`)
- **Priorität:** `P0`
- **Beschreibung:** Helles, modernes Vektor-Büro als interaktiver Grundriss mit 5 Pillar-Stationen, Whiteboard-Zone und Solutions Engineer am Whiteboard.
- **Akzeptanzkriterien:**
  - Sales Account Manager Avatar lässt sich per `WASD` und Pfeiltasten flüssig bewegen (mit Kollisionsbegrenzung).
  - Alternativ funktioniert jede Station, das Whiteboard und der SE direkt per Klick/Tap (inkl. mobilem Richtungs-Pad / Direktauswahl).
  - Annäherung oder Klick auf eine Pillar-Station hebt passende Ideenkarten hervor und zeigt einen klaren Aktions-Hinweis.
  - Kein 80s/90s-Retro-Stil, kein Shooter, kein Jenga-Turm.

### [x] BL-05 — Interaktive Whiteboard-Session & Architektur-Verbindung
- **Priorität:** `P0`
- **Beschreibung:** Interaktives Whiteboard neben dem Büro-Grundriss, auf das Bausteine gezogen/geklickt und per Architektur-Linie zur Gesamtlösung verbunden werden.
- **Akzeptanzkriterien:**
  - Alle 5 Kundenanforderungen sind nacheinander oder frei wählbar mit Briefing-Karte (Kundenrolle, Kontext, Pain Points).
  - Bausteine lassen sich per Drag & Drop sowie per 1-Klick/Tastatur in die beiden Architektur-Slots platzieren und wieder entfernen.
  - Sind zwei Bausteine platziert, können sie über den Verbindungs-Trigger / Port-Klick mit einer animierten SVG-Architekturlinie verbunden werden.
  - Lösungsprüfung evaluiert Kombination und Verbindung deterministisch.

### [x] BL-06 — Solutions Engineer (SE) Coaching-Engine & Konflikt-Feedback
- **Priorität:** `P0`
- **Beschreibung:** Der Solutions Engineer am Whiteboard berät, bewertet Entwürfe, feiert gültige Architekturen und leitet bei Widersprüchen gezielt auf die passende Pillar-Unterseite weiter.
- **Akzeptanzkriterien:**
  - **Richtige Lösung + Verbindung:** Punktevergabe (`+100` Pkt., `+25` Erstversuchs-Bonus), grünes verbundenes Architektur-Diagramm und fundierte SE-Bestätigung.
  - **Falscher Baustein / unpassende Lösung:** Wackel-Animation (respektiert `prefers-reduced-motion`) + Konflikt-Status „Widerspruch in der Architektur!“, Erklärung des SE, *warum* der Baustein nicht passt, und direkter Button zur passenden Pillar-Unterseite (`#video`).
  - Optionaler SE-Tipp-Toggle für eigenständiges Knobeln.

### [x] BL-07 — 5 Pillar-Unterseiten (`PillarView`)
- **Priorität:** `P0`
- **Beschreibung:** Eigene Hash-Unterseiten für Infrastructure (Open & Mainframe), Networking, Platform, Data Layer und Security im Lerncouch-Stil.
- **Akzeptanzkriterien:**
  - Jede der 5 Unterseiten ist direkt über Top-Navigation, Sidebar und SE-Konflikt-Link unter `#/pillar/<id>` ohne 404 erreichbar.
  - Jede Unterseite zeigt einen Hero-Bereich, die Übersicht der Broadcom-ISG-Produkte dieses Pillars (inkl. Highlights & Business-Impact), den SE-Erklärvideo-Bereich und die Praxisfall-Zusammenfassung.
  - Ein prominenter Rücksprung-Button führt direkt zurück ins virtuelle Büro an das Whiteboard zur passenden Kundenanforderung (`#/office?case=<id>`).

### [x] BL-08 — Abspielbarer SE-Erklärvideo-Player mit Kapitelmarken & Skript
- **Priorität:** `P0`
- **Beschreibung:** Vollwertiger, abspielbarer SE-Erklärvideo-Player auf jeder der 5 Pillar-Unterseiten mit synchronisierter Studio-Bühne, Kapitelmarken, optionaler Sprachausgabe und komplettem Transkript.
- **Akzeptanzkriterien:**
  - Abspielbarer Player mit Play/Pause, Vor/Zurück-Kapitelsprung, interaktivem Scrubber inkl. Kapitel-Markern, Zeitanzeige und Geschwindigkeit (`1x`, `1.25x`, `1.5x`).
  - Optionale deutsche Sprachausgabe (`window.speechSynthesis`) passend zum aktiven Kapitel, die beim Pausieren/Wechseln sauber stoppt.
  - Synchrone Visualisierung (SE-Avatar, animierte Architektur-Knoten, Untertitel) auf einer 16:9 Studio-Bühne.
  - Klickbare Kapitelmarken und vollständiges SE-Skript mit Hervorhebung des aktuellen Absatzes; das letzte Kapitel bespricht explizit die jeweilige Kundenanforderung und zeigt die passende Lösung.

### [x] BL-09 — Fortschrittsspeicherung, Score-System & Abschluss-Zertifikat
- **Priorität:** `P1`
- **Beschreibung:** Persistenter Lern- und Spielstand in `localStorage` sowie Abschluss-Dialog bei Lösung aller 5 Kundenanforderungen.
- **Akzeptanzkriterien:**
  - Gelöste Fälle, Punktestand und Erstversuchs-Boni bleiben über Reloads hinweg in `localStorage` erhalten.
  - Natives `<dialog>`-Modal für die Spielanleitung sowie für das ISG-Portfolio-Abschlusszertifikat bei 5/5 gelösten Fällen.
  - Reset-Funktion setzt Fortschritt auf Wunsch sauber zurück.

### [x] BL-10 — Qualitätssicherung: Unit-Tests, Build & Browser-Verifikation
- **Priorität:** `P0`
- **Beschreibung:** Automatisierte Tests für Validierungslogik und Hash-Routing sowie Überprüfung des Produktions-Builds und der laufenden App im Browser.
- **Akzeptanzkriterien:**
  - `npm test` (Vitest) testet alle 5 Soll-Stacks, Verbindungsprüfung, Konfliktfälle und Hash-Router-Pfade und läuft vollständig grün.
  - `npm run build` (`tsc -b && vite build`) läuft ohne TypeScript- oder Bundler-Fehler.
  - Keine `SeaScript`-Altlasten im Projektverzeichnis.
  - Visuelle und interaktive Verifikation der laufenden App (Büro-Steuerung, Whiteboard-Konflikt -> Pillar-Video -> Rücksprung -> Lösung).

### [x] BL-11 — Real-Time 3D Virtual Office Game (Three.js)
- **Priority:** `P0`
- **Description:** Replace the 2D SVG floorplan with a real-time WebGL 3D Office built with Three.js (`three`), featuring an inviting modern architectural interior, animated 3D Sales Account Manager character (`WASD`/Arrow-key camera-relative movement + click-to-walk raycasting + drag-to-orbit camera), 5 interactive 3D Pillar Stations, a live-updating 3D Glass Whiteboard, an animated 3D Solutions Engineer, and physical card pickup/carry-to-whiteboard gameplay.
- **Acceptance Criteria:**
  - Full-width responsive Three.js WebGL stage with procedural `CanvasTexture` floor and live 3D Whiteboard texture (no external image/model dependencies).
  - Player walks smoothly via `WASD`/Arrows, click-to-walk on the floor/stations/whiteboard, or touch D-pad, with wall/table collision bounds and walking limb animation.
  - Carrying a card renders a floating 3D card in front of the player; `[E]` or HUD action picks up cards at stations and places them onto the 3D Whiteboard.
  - Camera supports `Follow Cam` / `Overview Cam` toggle, drag-orbit, and reset view; graceful fallback if WebGL is unavailable.

### [x] BL-12 — Complete English Localization
- **Priority:** `P0`
- **Description:** Translate and polish 100% of the application UI, 3D HUD, Whiteboard, SE Coaching messages, all 5 Customer Cases, 10 Broadcom ISG Component Cards, all 5 Pillar pages, all 5 SE Explainer Videos (with `en-US` speech synthesis), modal dialogs, `index.html`, `README.md`, and unit tests into idiomatic English.
- **Acceptance Criteria:**
  - `<html lang="en">` and English metadata in `index.html`.
  - Zero German UI text remaining anywhere in `src/`.
  - All 5 SE explainer videos feature full English chapters, captions, transcripts, and `en-US` Web Speech playback.
  - `npm test`, `npm run build`, and browser verification pass with 0 errors.

### [x] BL-13 — ISG Overcooked: 3D War-Room Rush Engine & Rich Three.js Effects
- **Priority:** `P0`
- **Description:** Upgrade the 3D Virtual Office into an escalating 6-wave Overcooked-style 3-minute arcade game culminating in a Full 5-Pillar Stack Boss Finale, complete with animated Solution Assembly Conveyor Belt, SE Laser Scanner Gate, growing 3D Revenue Skyscraper outside the windows, rolling swivel chair & coffee-spill hazards, Dash particle trails, 3D confetti fireworks, conflict smoke bursts, floating 3D popups, Deal Gong, and synthesized Web Audio SFX.
- **Acceptance Criteria:**
  - 6 escalating waves (~3 minutes total): Waves 1–5 cover each ISG Pillar with rising speed & hazards, and Wave 6 Boss Finale requires 1 component from every single one of the 5 Pillars.
  - Animated 3D Conveyor Belt with scrolling chevron texture, physical labeled 3D crates, glowing pillar-colored docks, and SE Scanner Gate + swinging Deal Gong.
  - 3D Revenue Skyscraper grows floor-by-floor outside the glass windows as ARR increases toward the `$100M` Club.
  - Pooled 3D particle bursts (`confetti`, `smoke`, `dash`, `pickup`), floating 3D sprite popups, and Web Audio API SFX work with zero WebGL errors.

### [x] BL-14 — Sales Arcade Loop, Scorecard & Replayability
- **Priority:** `P0`
- **Description:** Add the Overcooked-style Order Ticket HUD, live countdown timer, `$100M` ARR pipeline & `1x–5x` Streak Multiplier, funny C-suite quips, Personal Best High Score persistence, post-run Sales Performance Scorecard `<dialog>`, and seamless toggle to Free Whiteboard Practice + all 5 Pillar SE Explainer Videos.
- **Acceptance Criteria:**
  - Mode switcher between **War-Room Rush (3-Min Arcade)** and **Free Whiteboard Practice** (auto-selected when returning from a Pillar SE Video via `#/office?case=<pillarId>`).
  - Live Order Ticket HUD displays wave difficulty, customer quote, countdown bar, and slot progress (`X/2` or `X/5 Pillars`).
  - Conflict/timeout overlay offers instant Retry AND a direct button to the relevant Pillar SE Explainer Video.
  - End-of-run Scorecard `<dialog>` displays Sales Rank, Total ARR, Personal Best comparison, Max Streak, and Wave summary.

### [x] BL-15 — Elevator Pitch Panic! 3D Panoramic Lift & Cross-Pillar Progression
- **Priority:** `P0`
- **Description:** Build the second 3D mini-game ("Elevator Pitch Panic!") in a panoramic Three.js glass elevator ascending from Floor 10 to the Floor 50 Penthouse (~2m50s), escalating cross-pillar complexity from 2 Pillars → 3 Pillars → 3 Pillars → 4 Pillars → all 5 Pillars simultaneously, with scrolling skyline, sunset Penthouse lighting, sliding doors, animated Executives with custom 3D props, confetti/smoke bursts, jolt shake, and Elevator Ding/Ascend SFX.
- **Acceptance Criteria:**
  - 5 escalating floors (Floors 10, 20, 30, 40, 50 Penthouse) requiring 2, 3, 3, 4, and 5 distinct Pillars.
  - 3D Glass Elevator cabin with animated sliding doors, live LED floor display, scrolling skyline & clouds, 3D Sales AM with holo-briefcase, SE Coach, and custom C-Level Executive props (`cloud-bill`, `sticky-notes`, `rogue-bot`, `audit-shield`, `golden-crown`).
  - Web Audio `playElevatorDing()` and `playElevatorAscend()` SFX work cleanly.

### [x] BL-16 — Cross-Pillar Pitch Engine, Routing, Navigation & Verification
- **Priority:** `P0`
- **Description:** Implement deterministic cross-pillar pitch validation (`elevatorEngine.ts`), Bullseye signature product bonus, `#/elevator` hash route, top-nav and mode switcher pills, `ScorecardDialog` / Penthouse scorecard, unit tests, and full browser verification.
- **Acceptance Criteria:**
  - `elevatorEngine.ts` validates 2–5 distinct required Pillars, detects wrong-pillar or duplicate-pillar conflicts, awards Bullseye bonus, and calculates Penthouse Sales Rank.
  - `#/elevator` route works in top-nav, sidebar, and hero mode switcher with zero 404s.
  - `npm test`, `npm run build`, and live browser QA pass with zero console or WebGL errors.

### [x] BL-17 — Elevator Pitch Panic Storyline & In-Elevator Gameplay Overhaul
- **Priority:** `P0`
- **Description:** Add a cinematic 3D Ground-Floor Lobby Walk-In Intro where Sales AM and SE Alex enter the empty glass elevator alone, animated Executive boarding & exit on Floors 10–50, SE Alex floor-to-floor story transitions & whisper hints, and a zero-scroll 10-card ISG Pitch Deck + Briefcase Slots embedded directly inside the 3D Elevator HUD.
- **Acceptance Criteria:**
  - Opening `#/elevator` plays the 3-beat Lobby Intro with Sales AM and SE Alex walking into the empty cabin (no executive present yet) and explaining how to win.
  - Each floor triggers `boarding` (doors open, C-level executive physically walks in with custom 3D prop), `playing`, `celebrating`, and `ascending` (executive walks out, doors close, lift rockets upward).
  - All 10 ISG component buttons, Briefcase slots (`2→5`), `Ask SE Hint`, and `PITCH DEAL!` are clickable directly inside the 3D Elevator HUD with zero scrolling needed.
  - Unit tests, production build, and live browser QA pass with zero console or WebGL errors.

### [x] BL-18 — Remove War Room & Build Interactive ISG Portfolio Map
- **Priority:** `P0`
- **Description:** Remove the War Room & Whiteboard Practice mode completely and make the interactive "ISG Broadcom Portfolio — The Products" architecture map (`#/portfolio`, default `#/`) the central home view, featuring all 5 stacked Pillar layers, all 30 clickable product tiles, the SILICON foundation bar, search filter, and interactive `VCF / AOD / ANS / TNZ / IMS / MSD / ESG` Division Legend.
- **Acceptance Criteria:**
  - Zero War Room / Whiteboard files, routes, navigation pills, or references remain anywhere in the codebase.
  - Clicking any of the 30 product tiles navigates straight to `#/pillar/<pillarId>?product=<productId>`, scrolling to and highlighting that product.
  - Clicking any Division badge filters/highlights all matching products across all 5 Pillars.

### [x] BL-19 — Expand All 5 Pillars & SE Explainer Videos with All 30 Official Products
- **Priority:** `P0`
- **Description:** Replace the legacy product set with all 30 official Broadcom ISG products from the slide (`Security`, `Data Layer`, `Platform`, `Networking`, `Infrastructure Open & Mainframe`), enriched with researched summaries, technical highlights, business impact, and "When to Pitch" sales cues, plus updated SE Explainer Videos for all 5 Pillars.
- **Acceptance Criteria:**
  - Infrastructure covers all 10 Open & Mainframe products (`VCF (w/PAIS*)`, `VCF TELCO`, `SALT SECURITY AUTOMATION`, `HYPERARMOR`, `VLR`, `Mgmt for DB2`, `SYSVIEW`, `WORKLOAD AUTOMATION`, `CA ENDEVOR`, `TOP SECRET`).
  - Networking, Platform, Data Layer, and Security each cover their exact 5 official slide products (total 30 products).
  - All 5 SE Explainer Videos walk through the exact updated products.

### [ ] BL-20 — New Cross-Pillar Elevator Questions, Consistency Audit & Verification
- **Priority:** `P0`
- **Description:** Generate 2 complete 5-floor Elevator Pitch scenario sets (10 cross-pillar scenarios escalating 2 → 3 → 3 → 4 → 5 Pillars) using curated 10-product decks drawn from the 30 official products, audit for stale terms, run unit tests & production build, and verify end-to-end in the browser.
- **Acceptance Criteria:**
  - `elevatorFloors.ts` provides Set A (Cloud, Private AI & Zero Trust) and Set B (Mainframe, Telco, Supply Chain & NetOps) across all 30 products.
  - `npm test`, `npm run build`, stale-term audit, and live browser QA pass with zero console or WebGL errors.
