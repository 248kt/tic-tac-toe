# Tic·Tac·Toe

A clean, animated online tic-tac-toe game — play friends over the internet or practice against a bot.

**Play it:** https://248kt.github.io/tic-tac-toe/

## Features

- **Online multiplayer** over WebRTC (PeerJS): create a room, share the 4-letter code, play — no accounts, no server to run
- **In-game chat** with your opponent, under your chosen nickname
- **Practice mode** vs a bot with three difficulties: easy (random), medium (mostly smart), hard (perfect minimax — unbeatable). Practice results aren't recorded
- Animated X/O placement (SVG stroke-draw via Framer Motion), win-line strike, confetti
- Synthesized sound effects (Web Audio) with a settings toggle
- Dark mode with a warm palette matching the cream (`#FFF5EF`) light theme
- Online record in `localStorage`: wins, losses, draws, win streaks, daily win streaks
- Leaderboard with all-time wins, best streaks, and daily streaks (per local player name)

## Stack

Vite · React · TypeScript · Tailwind CSS v4 · Framer Motion · lucide-react · canvas-confetti · PeerJS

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
