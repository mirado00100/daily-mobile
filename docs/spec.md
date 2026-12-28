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
