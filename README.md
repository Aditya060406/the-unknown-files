# The Unknown Files: case UF-047

This is a mystery game for round 01, "Spot the imposter". The player examines seven evidence items. The player then reports the items that are not correct. The server calculates the score.

The case workspace looks like the internal records system of an agency. The game starts with a video introduction with voice narration.

Technology: React, Vite, Tailwind CSS, Framer Motion and Lucide icons.

## Start the game on your computer

```bash
npm install
```

```bash
npm run dev
```

Then open `http://localhost:5173`.

## Media

The folder `public/assets/` contains all video, audio and images:

- `intro-transmission.mp4`: the background video of the introduction.
- `narration.mp3`: the voice narration. The file `src/data/subtitles.json` contains the subtitle times.
- `ambient-drone.mp3`: the background sound.
- Six images for the story and the evidence.

The fonts come from Google Fonts.

## Answers and score

- The answer key is in `server/answerKey.json`. Only server code reads it.
- The local server (`vite.config.js`) and the Vercel functions (`api/`) use `server/evaluator.js`.
- The deploy workflow searches `dist/` for the default passkey and one text from the answer key. The workflow stops if it finds one of them.

## Organizer access

1. Select **Organizer**, or push `Ctrl/Cmd + Shift + O`.
2. Enter the passkey.

The default passkey is `UF047-DIV-ADMIN`. For the live site, set the `ORGANIZER_PASSKEY` environment variable to a different value.

## Automatic deployment

A push to `main` starts [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml):

1. The workflow installs the packages and builds the site.
2. The workflow does the answer check.
3. The workflow deploys the site to Vercel. This step needs the secrets `VERCEL_TOKEN`, `VERCEL_ORG_ID` and `VERCEL_PROJECT_ID`.
