# The Unknown Files

**Case UF-047. Do not trust all that you see.**

![A hooded figure stands in a green portal](public/assets/arrival-frame.jpg)

A mystery game that you play in the web browser. An intruder changed records in a company archive. You examine seven evidence items, compare them with other sources and report your findings. The server calculates your score.

**Play the game:** link coming soon

## How to play

1. Click the start screen or push a key. A short film with voice narration starts. You can skip it.
2. Open the **Evidence Room** and examine each item.
3. Compare the items with **Personnel** and the **Web Archive**, a saved copy of the company website.
4. Open the **Report**. Give a verdict and explain a specific discrepancy for each item; copying the evidence alone is not enough.
5. Send the report to get your score.

You do not need programs or hacking tools.
Team members see submitted finding statuses, submitter names, times, badges, and
ranks update automatically. Written explanations and unfinished drafts remain
on the device where they were entered.

## Features

- A start screen made from the last shot of the film.
- A dark console interface with a green accent.
- Evidence of different types: network data, a charter, a staff list, a system log, a certificate and a photo with file data.
- A saved company website with five pages. The viewer blocks its external links.
- Score calculation on the server. The answer key is not in the files that the player gets.
- A protected view for the game organizer.
- Layouts for mobile, computer and TV. The site selects the layout automatically. On a TV, the arrow keys move between controls.

## Technology

| Part | Tools |
|---|---|
| Interface | React 19, Tailwind CSS 4, Framer Motion, Lucide icons |
| Build | Vite 6 |
| Server | Vercel Functions (Node.js) |
| Sound | Web Audio API and local audio files |
| Delivery | GitHub Actions and Vercel |

## Start the game on your computer

You need Node.js 22 or later.

```bash
npm install
```

```bash
npm run dev
```

Then open `http://localhost:5173`.

To examine the production build, use `npm run build` and then `npm run preview`.

## How the answers stay private

- Only server code reads the answer key, `server/answerKey.json`.
- The browser sends the findings to `/api/score` and gets only the score and the result for each item.
- The deploy workflow searches the built files for known answer text. It stops if it finds this text.
- The optional local `ROUND1_ANSWERS.md` guide is ignored by Git and Vercel and blocked by the Vite development server. Keep it private.

The repository contains the answer key. Keep the repository private while people play.

## Organizer view

The organizer view shows the answer key. It can also show the explanations to players after they send a report.

1. Set the `ORGANIZER_PASSKEY` environment variable to your own secret value. Do this before you publish the site.
2. In the game, select **Organizer**, or push `Ctrl/Cmd + Shift + O`.
3. Enter your passkey.

Do not write the passkey in the repository.

## Project layout

| Path | Contents |
|---|---|
| `src/components/` | The screens and the intro |
| `src/data/` | The case data that players can see, and the subtitle times |
| `server/` | The answer key and the score rules |
| `api/` | The Vercel functions |
| `vite.config.js` | The same API for local use |
| `public/assets/` | Video, audio and images |

When you add an API endpoint, add it in `api/` and in `vite.config.js`.

## Deployment

A push to `main` starts [the workflow](.github/workflows/deploy.yml). It builds the site and does the answer check. Then it deploys to Vercel.

For deployment, add the repository secrets `VERCEL_TOKEN`, `VERCEL_ORG_ID` and `VERCEL_PROJECT_ID`. The workflow skips this step if a secret is missing. It fails if the token is not valid.
