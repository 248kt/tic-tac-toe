# Tic·Tac·Toe

A clean, animated online tic-tac-toe game where you play against a simple computer AI.

**Play it:** https://248kt.github.io/tic-tac-toe/

## Features

- Animated X/O placement (SVG stroke-draw via Framer Motion) and a win-line strike
- Three AI difficulties: easy (random), medium (mostly smart), hard (perfect minimax — unbeatable)
- Local stats in `localStorage`: wins, losses, draws, win streaks, and daily win streaks
- Leaderboard with all-time wins, best streaks, and daily streaks (per local player name)
- Confetti when you win, cream-colored UI (`#FFF5EF`)

## Stack

Vite · React · TypeScript · Tailwind CSS v4 · Framer Motion · lucide-react · canvas-confetti

## Development

```sh
npm install
npm run dev
```

## Deployment

Deployed to GitHub Pages from the `gh-pages` branch:

```sh
npm run deploy
```
