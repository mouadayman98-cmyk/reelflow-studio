# ReelFlow AI

ReelFlow AI is a standalone, production-grade SaaS clone of the official HeyGen HyperFrames application. It is a Vite + React + TypeScript + Tailwind SPA, fully rebranded (ReelFlow / ReelFlow AI, neon violet palette), with the HyperFrames-style studio UI shell, a multi-AI provider gateway, and Supabase-backed persistence (auth, projects, compositions, assets, media storage).

## Scripts

```bash
npm install
npm run dev      # start Vite dev server (http://localhost:5173)
npm run build    # tsc -b && vite build -> dist/
npm run preview  # preview the production build
```

## Environment

Create a `.env.local` (the project already ships one) with:

```
VITE_SUPABASE_URL=...
VITE_SUPABASE_ANON_KEY=...
VITE_GROQ_API_KEY=...
```

The Supabase project must expose the tables `projects`, `compositions` (with `draft_json`), `assets`, and the storage bucket `reelflow-media`.

If Supabase env vars are missing, the app falls back to a local studio route (`/studio/local`).

## Multi-AI provider gateway

Available providers (selectable in the AI settings modal and in the Home prompt box agent dropdown):

- **ReelFlow Agent (Groq Llama 3.3 70B - 0$ Fast)** – `https://api.groq.com/v1`, model `llama-3.3-70b-versatile`, API key auto-filled from `VITE_GROQ_API_KEY`.
- **Ollama Local (0$ Offline)** – `http://localhost:11434/v1`, model `qwen2.5-coder:7b`.
- **Custom API / OpenCode** – user-provided base URL, API key and model.
- **Claude Code** – direct API integration.

"Tester la connexion" pings `/models` (fallback: a tiny chat completion) and shows `Connecté ✅` / `Erreur ❌`.

## Upstream sync command

To pull future HyperFrames updates into this project:

```bash
git remote add upstream https://github.com/heygen-com/hyperframes
git fetch upstream
```

## Project structure

- `src/engine/` – composition/layer model, keyframes, WebGL shader transitions, player logic.
- `src/store/` – editor store (zustand), AI store (provider gateway), project store.
- `src/adapters/supabase.ts` – Supabase adapters (projects, compositions, assets, storage).
- `src/components/shell/` – global shell (sidebar, top tabs, profile).
- `src/pages/` – Home, Brand kits, Inspirations, Publish, Projects, Hyper Effects, Motions Lab, Viral Clone, Studio editor, Auth, Dashboard.
- `src/lib/` – Supabase client, auth context, AI tool execution.

## Deployment

`vercel.json` contains the SPA rewrite:

```json
{ "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }] }
```
