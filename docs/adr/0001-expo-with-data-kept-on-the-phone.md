# 1. Expo, with data kept on the phone

Date: 2026-12-28. Status: accepted.

## Context

The app runs on Android and iOS, must feel fast on a mid-range phone, and must stay useful with a poor connection. The API answers in 0.2 to 1 second.

## Decision

- Expo SDK 58 with Expo Router, strict TypeScript and the React Compiler.
- TanStack Query fetches data. The last answer is saved with `expo-sqlite/kv-store`, whose synchronous reads put saved data on the first frame.
- Reanimated moves the background outside the JavaScript thread. Drawings never change while they move.
- The visual identity lives in `src/theme`. ESLint rejects raw colours, font names and font sizes elsewhere.

## Consequences

- Everything runs in Expo Go, so no local Android or iOS tools are needed during development.
- Saved data carries a version in its key. A change of shape needs a new key.
- The web build is only a development preview. It saves to `localStorage`.
