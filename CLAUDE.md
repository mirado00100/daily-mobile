# CLAUDE.md

A mobile app for daily needs, built with Expo. It reads the Daily API (`https://daily-api.mushinry.com`).

## Commands

- Run: `npm start`, then scan the code with Expo Go
- Check before handing over: `npm run check`

## Rules

- Follow `docs/spec.md`. Record significant decisions in `docs/adr/`.
- Expo changes with every SDK: read `https://docs.expo.dev/versions/v58.0.0/` before using one of its APIs.
- Install packages with `npx expo install`, which picks compatible versions.
- Data from the API goes through `useSavedQuery`, which shows the last visit's data first.
- One folder per domain in `src/features/`. Files in `src/app/` only connect routes to screens.
- Every text people read is in `src/i18n`, in French and English.
