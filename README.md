# Streaks — Habit Tracker

A habit tracker built with plain HTML, CSS, and JavaScript — no frameworks, no build step. Add habits, check off days on a 30-day calendar, and watch your current and best streaks update live. Everything is saved to the browser's `localStorage`.

## Features
- Add habits with a name and a color
- 30-day calendar per habit — click any day to toggle it complete (great for backfilling a demo streak, not just today)
- **Current streak**: consecutive days ending today (or still "alive" through yesterday if you haven't checked in yet today)
- **Best streak**: longest run ever recorded for that habit
- Top summary bar: total habits, habits done today, best streak across all habits
- Delete a habit (with a confirmation prompt)
- Data persists across reloads via `localStorage` — no backend needed

## Project structure
```
habit-tracker/
├── index.html
├── style.css
└── script.js
```

## Run it locally
No build step or server required — just open `index.html` in a browser.

For a nicer local workflow (so relative paths and localStorage behave exactly like they would on a real host), you can also serve it:
```bash
npx serve .
```

## Deploy it (for the "live deployed URL" requirement)
Easiest option — **GitHub Pages**:
1. Push this folder to a GitHub repo.
2. Repo → **Settings → Pages** → set source to your `main` branch, root folder.
3. GitHub gives you a live URL like `https://yourname.github.io/habit-tracker/`.

Netlify or Vercel also work great for static sites like this — drag-and-drop the folder on netlify.com/drop for an instant link.

## Notes on the streak logic
- A day only counts once you click it — clicking an already-completed day un-marks it.
- "Current streak" doesn't reset to 0 the moment a new day starts; it stays alive through yesterday's check-in until you either check in today or let a full day pass without doing so.
- "Best streak" is recalculated from the full completion history each time, so it stays accurate even if you go back and edit past days.
