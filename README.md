# THE UNKNOWN FILES — CASE UF-047

**Round 01 · Spot the Imposter · Digital Investigation Division**

A cinematic, voice-led, Doomsday-inspired multiverse mystery investigation built with React, Vite, Tailwind CSS, Framer Motion, Lucide Icons, and local offline media assets.

## Running Locally

```bash
npm install
npm run dev
```

Open `http://localhost:5173`.

## Architecture & Security

- **Local Offline Media Assets** (`public/assets/`):
  - `intro-transmission.mp4`: Multi-scene Doomsday/Sovereign background trailer
  - `narration.mp3`: Deep mature cinematic male voiceover paired with synced timestamps in `src/data/subtitles.json`
  - `ambient-drone.mp3`: Low-frequency sub-bass atmosphere
  - 6 bespoke 16:9 scenes (`multiverse-destruction.jpg`, `multiverse-collapse.jpg`, `sovereign-silhouette.jpg`, `dimensional-portal.jpg`, `abandoned-intel-facility.jpg`, `facility-surveillance.jpg`)
- **Server-Side Answer Key & Scoring**:
  - Local dev/preview middleware (`vite.config.js`) and Vercel Serverless Functions (`api/score.js`, `api/organizer/unlock.js`) share `server/evaluator.js` and `server/answerKey.json`.
  - Answer explanations and passkeys are never bundled into participant frontend assets (`dist/`).
- **Organizer Access**:
  - Click **ORGANIZER** in the header (or press `Ctrl/Cmd + Shift + O`).
  - Passkey defaults to `UF047-DIV-ADMIN` unless overridden by the `ORGANIZER_PASSKEY` environment variable in production.

## GitHub Actions & Automatic Deployment

Push to `main` triggers [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml):
1. Installs dependencies (`npm ci`), builds (`npm run build`), and verifies no organizer secrets appear in `dist/`.
2. Automatically deploys to **Vercel** when repository secrets `VERCEL_TOKEN`, `VERCEL_ORG_ID`, and `VERCEL_PROJECT_ID` are configured (also configure `ORGANIZER_PASSKEY` in Vercel project environment variables).
