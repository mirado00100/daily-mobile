# 6. Background sounds that follow the sky

Date: 2026-12-29. Status: accepted.

## Context

The app gets quiet background sounds. Like the drawings, they will be replaced later. People open the app in public, and often while they listen to something else.

## Decision

- Each scene of the theme has one looping sound, named in `src/theme/sounds.ts`.
- `expo-audio` plays them. It works in Expo Go. Its microphone permission and its background playback are turned off.
- One component plays the sound for the whole app, so it goes on between Today and Weather.
- The sounds are on at first. They respect silent mode, mix with other apps, and never play when that can't be set.
- The files are WAV: compressed formats can leave a gap in a loop. The placeholders are made by a script, so no licence applies.

## Consequences

- The app is about 2.6 MB larger.
- On Android, vibrate mode also silences them.
- Whether a sound is pleasant, and loops well on a phone, can only be judged by listening.
- After headphones are unplugged, or the phone leaves silent mode, the sound comes back only at the next change of tab or sky, or return to the app. Trying again by itself could play aloud in public.
- On Android, the sound goes on during a call while the app is on screen: `expo-audio` hears of calls only when it may interrupt other apps.
- On Android 11 and earlier, opening the app during a call may turn on the loudspeaker, because `expo-audio` sets it with the audio mode. Not yet tested on a phone.
