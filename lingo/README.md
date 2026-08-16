# Welcome to your Lovable project

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Open your project in the [Lovable editor](https://lovable.dev) and keep building.

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: connect the project to GitHub and every change made in Lovable is committed straight to your repository.
- **Full ownership**: this code is yours. Push to your repository and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

## Built with

- TanStack Start
- TypeScript
- React
- Tailwind CSS

## CRM integration

EEDU Lingo now talks to the Education CRM backend for real accounts, XP sync, and the leaderboard (see `src/lib/api.js`, `src/lib/store.jsx`). Point it at your CRM backend:

```
# .env
VITE_API_URL=http://localhost:5000/api
```

If the CRM backend is unreachable, login/register/leaderboard fall back to a local-only demo mode automatically.

## New: "Harfni to'ldirish" (fill the missing letter) game

`/game` — pick a target language (EN / RU / KO / UZ), a random word loses one letter, choose the right one from 4 options. Built from the same `DECKS` used by the flashcard trainer, so no separate word list to maintain. See `src/lib/letterGame.js` and `src/routes/game.jsx`.
