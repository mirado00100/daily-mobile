# 9. Focus while the phone is locked

Date: 2026-12-30. Status: accepted. Changes the audio rules of [ADR 6](0006-background-sounds.md) for the focus sound only.

## Context

People lock the phone while they focus. The session, its sound and its end must go on. Android pauses the timers of JavaScript when the app is not on screen.

## Decision

- The focus sound plays in the background with the media controls of `expo-audio`, which Android requires. These controls need the sound to stop other apps' music. The sky's sounds still mix with it, and stop with the app.
- While it plays, the sound itself tells the app to check the time. That is what stops it at the end of a session, instead of a timer.
- `expo-notifications` schedules the end of the session, and of the break that follows, when the timer starts. Android delivers them without the app.
- `USE_EXACT_ALARM` makes them arrive on time. Without it, Android may delay them by minutes.
- A small native module in `modules/lock-screen` draws the app over the Android lock screen, only while the timer runs on the Focus screen. While locked, a touch asks to unlock first.

## Consequences

- Google Play accepts `USE_EXACT_ALARM` only for apps whose main purpose is an alarm, a timer or a calendar. Before publishing there, replace it with a permission that the person grants in the phone's settings, or accept late notifications.
- iPhones don't let an app draw over the lock screen: there, only the sound and the notifications go on.
- The media control pauses the sound, not the timer.
- The native module doesn't exist in Expo Go, where the app works without the lock screen view.
- `expo-notifications` also brings code for messages sent by a server. The app doesn't use it.
