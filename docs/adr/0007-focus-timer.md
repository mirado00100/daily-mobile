# 7. A focus timer kept as an end time

Date: 2026-12-29. Status: accepted.

## Context

The app gets a focus screen with a countdown, breaks, and themes that pair an image with a sound. Phones stop an app's code in the background, so counting seconds would drift.

## Decision

- A running timer is saved as the moment it ends. The time left is worked out from the phone's clock, and what ended meanwhile is caught up when the app returns.
- The timer is plain functions in `src/features/focus/timer.ts`, tested without a screen. One provider shares and saves it.
- Each theme has its colours and its sound in `src/theme`, and its drawing in `src/components/backdrop`. Screens only know its name.
- One player still serves the whole app. During a focus session it plays the theme's sound instead of the sky's.
- The focus sound plays in silent mode, unlike the sky's: the person starts it, often with the phone silenced. It has its own button.
- `expo-keep-awake` keeps the screen on, only on this screen and while the timer runs.

## Consequences

- Changing the phone's clock changes the time left, but never beyond the length of the session.
- Until the sound is allowed in the background, it stops when the app leaves the screen, and nothing announces the end of a session there.
- The six sounds add about 6 MB.
