# Somil Raghuwanshi — Portfolio

Personal portfolio built with React, Vite, Tailwind CSS, Framer Motion, Recharts, and a Canvas 2D dot-particle portrait engine.

## Font Notice

Display font: Cravelo DEMO (personal use). Replace with a licensed version or a free alternative before commercial use.

All display font usages route through `--font-display` in `src/index.css`, making it easy to swap. Reference EULA and readme files from the font archive are stored in `/docs`.

## Running Locally

```powershell
npm.cmd install
npm.cmd run dev
```

## Updating Content

- **Automatic Stats Sync**:
  - **GitHub Actions** (`.github/workflows/update-stats.yml`) runs every 12 hours and updates `src/data/liveStats.json` with live LeetCode, Codeforces, CodeChef, and GitHub stats.
  - **Serverless Live Proxy** (`api/cp-proxy.js`) fetches fresh stats on demand when deployed on Vercel (with 1-hour Edge caching) and falls back to browser APIs + `liveStats.json` locally.
  - Manual CLI sync: `npm.cmd run update-stats` (from `portfolio/`).
- General portfolio text & curated projects: `src/data/content.js`
- Live telemetry snapshot & cache settings: `src/data/cpData.js` and `src/data/liveStats.json`
- Hero portrait: replace `src/assets/hero-portrait.jpg`
- Resume PDF: replace `public/resume.pdf`
