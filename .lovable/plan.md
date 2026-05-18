# AeroSync AI — Full Platform Rebuild Plan

Scope is huge. I'll execute over several turns, each producing working, testable functionality. Theme: premium light/glass + aviation navy/cyan, BLR (Kempegowda Intl) airport context.

## Turn 1 — Foundation & shared systems
- New design tokens in `styles.css`: light glass surfaces, navy/cyan accents, status colors (op-green, warn-amber, alert-red), runway/radar gradients, glass-panel utility, scanline + sweep animations.
- `src/lib/blrData.ts` — realistic BLR seed data: 2 runways (09L/27R, 09R/27L), Terminals T1/T2, gates, 40+ live flights (IndiGo/Air India/Vistara/Emirates/Lufthansa), airlines, stands, NOTAMs, weather defaults.
- `src/lib/liveFeeds.ts` — hooks: `useOpenSkyBLR()` (bounded bbox around VOBL), `useOpenMeteoBLR()`, `useSimTicker()` to mutate flight ETAs/gates every few seconds.
- `src/components/ai/AIChat.tsx` — reusable chat UI (bubbles, typing dots, timestamps, glass panel) that POSTs to `/api/chat-{role}`.
- `src/components/common/` — `StatPill`, `LiveBadge`, `GlassCard`, `Sparkline`, `RadarSweep`, `RunwayStrip`.

## Turn 2 — Passenger Portal (real screens)
Replace `PortalModulePage` per-route with dedicated pages:
- `/passenger/dashboard` — hero with next flight, weather chip, gate, countdown, quick links, notifications strip.
- `/passenger/flight-status` — live departures + arrivals tables (auto-refresh, status pills, delay reasons).
- `/passenger/boarding-pass` — realistic barcode pass card (SVG), seat/gate/zone/QR.
- `/passenger/baggage` — tracking timeline (checked → loaded → in-transit → carousel) with belt #.
- `/passenger/terminal-map` — SVG T1/T2 floorplan with gates, lounges, food, security, your location pin.
- `/passenger/notifications` — feed (gate change, boarding, baggage).
- `/passenger/ai-concierge` — AIChat embedded.

## Turn 3 — Authority Operations Center
- `/authority/dashboard` — AOCC: KPI tiles (on-time%, pax flow, active flights, runway util), live runway strip, alert feed, weather radar mini, charts (Recharts) for hourly movements + pax flow heat.
- `/authority/live-tracking` — Digital Twin (see turn 4) embedded summary + flight table.
- `/authority/fids-board` — full FIDS dark board with flip-style rows.
- `/authority/runway-state` — runway occupancy timeline + landing/takeoff queue.
- `/authority/gate-state` — gate grid (occupied/turnaround/free) with turnaround timers.
- `/authority/kpis` — analytics charts (delay causes, airline OTP, pax throughput).
- `/authority/incidents` — incident feed + emergency mode toggle.
- `/authority/ai-ops` — AIChat for authority.

## Turn 4 — Digital Twin (BLR airside)
- `src/components/twin/AirportTwin.tsx` — SVG top-down: two parallel runways, taxiways A/B/C, T1 + T2 with gate fingers, apron stands. Pan/zoom via pointer; aircraft icons interpolating along taxi paths; service vehicles; weather overlay layer; runway edge lights pulsing; click aircraft for popup. Emergency mode (red overlay + siren pulse).
- Add Twin module route at `/authority/digital-twin` and embed mini in dashboard.

## Turn 5 — Captain Portal + Bird Hazard AI
- `/captain/dashboard` — flight brief card, route map (great-circle SVG VOBL→DEL example), weather, NOTAM list, runway assignment, aircraft systems gauges.
- `/captain/weather`, `/captain/notams`, `/captain/route-plan`, `/captain/pre-flight-brief` — dedicated screens.
- `/captain/ai-copilot` — AIChat.
- `/captain/bird-hazard` — Bird Hazard AI:
  - Tabs: Live Cam Sim / Upload Video / Thermal / Radar
  - `<video>` with overlaid `<canvas>` drawing simulated detection boxes (deterministic-pseudo-random based on frame time), confidence %, bird count, threat level (LOW/MED/HIGH/CRITICAL), AI hazard score gauge.
  - Radar mode: sweep animation + blip generation with bearing/distance.
  - Thermal mode: CSS hue-rotate/contrast filter on video.
  - Event log timeline, "Trigger Sonic Deterrent" button → toast + log entry, AI recommendations panel.

## Turn 6 — Routing/Auth polish, README, deploy check
- Replace `PortalModulePage` usage in `App.tsx` with the new pages.
- Verify guards, refresh persistence, build succeeds.
- README deployment notes for Netlify env vars.

## Technical notes
- All AI calls stay via existing `/api/chat-*` Netlify functions (already provider-chained). No client-side keys.
- OpenSky: `https://opensky-network.org/api/states/all?lamin=12.9&lomin=77.6&lamax=13.3&lomax=77.85` — no key needed; fall back to simulated feed on error.
- Open-Meteo: `https://api.open-meteo.com/v1/forecast?latitude=13.1986&longitude=77.7066&current=temperature_2m,wind_speed_10m,wind_direction_10m,weather_code&hourly=visibility`.
- Recharts already in deps (chart.tsx exists).
- No new heavy deps expected; reuse shadcn primitives.

I'll start with **Turn 1** now and continue turn-by-turn. Say "continue" between turns or name a turn to jump to.
