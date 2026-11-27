# PromptPilot — AI Cost Calculator

A lightweight educational calculator for estimating AI drafting costs in support ticket workflows. Designed to be embedded in a Kalvium learning lesson via iframe.

## Features

- Interactive sliders and numeric inputs for tickets, generations, tokens, and pricing
- Live cost calculations (daily requests, cost per generation, daily/monthly cost)
- Budget utilisation progress bar with within / approaching / exceeded states
- Learning challenge with completion detection
- Reset to defaults
- Client-side only — no backend, auth, or external APIs

## Tech stack

- React + Vite
- CSS
- Ready for Vercel deployment

## Getting started

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

Preview the production build:

```bash
npm run preview
```

## Deploy on Vercel

Connect this repository to Vercel, or run:

```bash
npx vercel
```

The build command is `npm run build` and the output directory is `dist`.

## Note on pricing

All token prices shown in the calculator are **illustrative** for learning purposes and do not reflect actual provider rates.
