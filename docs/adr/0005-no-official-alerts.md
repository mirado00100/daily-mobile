# 5. No official alerts

Date: 2026-12-29. Status: accepted. Supersedes [ADR 4](0004-unknown-alerts-are-never-none.md).

## Context

The API no longer gives official alerts, because their provider was not reliable.

## Decision

Remove alerts from the app completely: the screen, the line on Today, the texts and the code that saved them.

## Consequences

- The app says nothing about alerts, not even that it can't check them.
- `thunderstorm` and the other conditions are forecasts from weather models, not warnings.
- Alerts saved by an earlier version stay on the phone, unread, under keys that contain a rounded position. Reinstalling the app or clearing its data removes them.
