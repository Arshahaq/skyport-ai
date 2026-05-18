# AeroSync AI — Smart Airport Operations Platform

Production-ready React + Vite SPA with Netlify Functions for AI chat (Groq → OpenRouter → Gemini fallback chain). Designed for aviation-grade airport operations demos.

## Stack

- **Frontend:** React 19 + Vite 7 + TypeScript + Tailwind 4 + shadcn/ui + Framer Motion
- **Routing:** React Router (SPA)
- **AI backend:** Netlify Functions (Node) — server-side keys only, no Lovable AI Gateway, no browser-side LLM calls
- **Live data (planned):** OpenSky network, Open-Meteo

## Local development

```bash
npm install
npm run dev          # Vite at http://localhost:8080
# In another shell, to test Netlify Functions locally:
npx netlify dev      # http://localhost:8888 with /api/* routed to functions
```

## Deploying to Netlify

1. Push the repo to GitHub.
2. In Netlify: **Add new site → Import from Git**.
3. Build command and publish dir are auto-detected from `netlify.toml`:
   - Build: `npm run build`
   - Publish: `dist`
   - Functions: `netlify/functions`
4. **Set environment variables** in **Site settings → Environment variables**:
   - `GROQ_API_KEY` (primary)
   - `OPENROUTER_API_KEY` (fallback)
   - `GEMINI_API_KEY` (last-resort fallback)
   - Do **not** use the `VITE_` prefix — these are server-side only.
5. Deploy. SPA routing and `/api/*` rewrites are pre-configured.

## API endpoints (Netlify Functions)

| Endpoint | Purpose |
|---|---|
| `POST /api/chat-passenger` | Passenger concierge AI |
| `POST /api/chat-authority` | Operations copilot AI |
| `POST /api/chat-captain` | Pilot copilot AI |

Request body:
```json
{ "messages": [{ "role": "user", "content": "When does my flight board?" }] }
```
or simply: `{ "message": "..." }`.

Response: `{ "reply": "...", "provider": "groq" | "openrouter" | "gemini" | "fallback" }`.

## Roadmap

This is stage 1 (landing + login). Upcoming:

- **Stage 2:** Passenger portal (boarding pass, flight status, AI chat, terminal nav, baggage)
- **Stage 3:** Authority operations console (live tracking, runway status, FIDS, KPIs)
- **Stage 4:** Airport Digital Twin (top-down map, taxi movement, gate occupancy)
- **Stage 5:** Captain portal + Bird Hazard AI (radar sim, CV overlays, sonic deterrent)
- **Stage 6:** Live OpenSky + Open-Meteo integration
