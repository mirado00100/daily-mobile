# Spec: version 1

## Clean, replaceable code

The visual identity is being designed separately and will replace the current look. The code must be clean, and each part easy to replace.

- **One theme.** Colours, fonts, text sizes, spacing and corner radii are defined in one theme folder. No screen or component contains a raw value.
- **Names say the purpose, not the look:** `accent`, not `yellow`.
- **The sky background is one component.** It receives the weather and the time of day, and knows nothing about the screens. Replacing it changes no screen.
- **The hourly chart is one component.** It receives plain data, so another chart can take its place.
- **Look and logic stay apart.** Data fetching, conversion and forecast sentences contain no styling, and are tested without rendering a screen.

### Accepted when

- Changing every colour and font only touches the theme folder.
- An automated check fails when a raw colour or font name appears outside the theme folder.
- Replacing the sky or the chart touches only its own folder.

## Background sounds

Quiet sounds follow the sky on screen: birds by day, insects at dusk, wind, rain, and crickets at night. The current files are placeholders.

### Accepted when

- Today and Weather play the sound of the sky they show. It fades out on the other screens.
- It plays quietly on first opening. A switch in Settings stops it at once, and it stays off after a restart. Both screens have a button to Settings.
- It stops when the app goes to the background, and resumes on return.
- It stays silent when the phone is on silent or vibrate, which Settings says under the switch, and never stops the person's own music.
- If a sound can't be played, the app works normally without it.
- Replacing a sound touches only `assets/sounds` and `src/theme/sounds.ts`.
- The app asks for no new permission.

## Focus

A fourth tab counts down work sessions over a background that sets a mood. The current images and sounds are placeholders.

| Mode    | Focus                | Short break | Long break | Sessions before the long break |
| ------- | -------------------- | ----------- | ---------- | ------------------------------ |
| Classic | 25 min               | 5 min       | 15 min     | 4                              |
| Long    | 50 min               | 5 min       | 15 min     | 3                              |
| Short   | 15 min               | 3 min       | 10 min     | 4                              |
| Deep    | 90 min               |             | 20 min     | 1                              |
| Simple  | chosen by the person |             |            |                                |

### Accepted when

- The time left is large, written `hh:mm:ss`, and always counts down.
- A break starts by itself after a session. The next session waits for the person.
- The time stays right when the app is closed and opened again.
- Six themes (blue, green, yellow, red, black, white) change the image and the sound together. The choice is remembered.
- The sound plays only during a focus session, on every tab, and stops during breaks and pauses. The sky is silent too while the timer runs. It plays in silent mode, because the person started it. A button on the screen turns it off, and it stays off.
- While the timer runs, the screen doesn't lock by itself. After 30 seconds without a touch, unless a screen reader is on, or at once after a double tap beside the controls, the dark view starts. A touch brings the rest back, and does nothing else. So does the start of a break.
- In the dark view, the darkened image fills the whole screen. Only the time stays, in the middle of the screen, with the name of a break above it and the task below it.
- Focus turns with the phone when the phone's own rotation is on, and the time is written across the screen. The other screens stay upright.
- The image goes on behind the tabs, under a thin veil that keeps their names readable. Each theme is chosen by a small image of it.
- Every text on a theme has a contrast of at least 4.5 to 1.
- Replacing an image touches only `src/components/backdrop`. Replacing a sound touches only `assets/sounds` and `src/theme/sounds.ts`.

### Tasks and time spent

- The current task is written below the time, smaller. Pressing it opens the tasks: choose one, add one, or remove one. A task is optional.
- Tasks are remembered. Adding a name that exists, whatever its capitals, chooses it.
- The time spent focusing is shown for today, this week (from Monday) and each task. It counts sessions that were paused or stopped, and never breaks.
- Changing the task during a session gives each task its own part of the time.
- Time counts for the day it started, and is still counted if the session ends while the app is closed.
- Removing a task keeps its time in the totals. Adding it again brings its own time back.
- Tasks and times stay on the phone.

### While the phone is locked

- The focus sound goes on when the phone is locked or another app is open, until the session ends. It stops the music of other apps, and the phone shows a control to pause it.
- A sound paused from there, or by another app's music, doesn't start again by itself.
- A notification announces the end of each session and each break. The app asks for the permission at the first start, and works without it.
- On Android, waking the locked phone during a session or a break shows the dark view over the lock screen, only when Focus was on screen.
- There, only the time and the name of a break can be seen, never the task. A touch asks to unlock the phone before anything else is shown.
