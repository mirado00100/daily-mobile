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
