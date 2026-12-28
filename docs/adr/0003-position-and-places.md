# 3. Approximate position, kept on the phone

Date: 2026-12-28. Status: accepted.

## Context

Weather needs a place. A phone's position is personal data, and the API needs it only to about a kilometre.

## Decision

- Start with Antananarivo. Ask for the position only when the person presses its button.
- Ask Android and iOS for the approximate position only. `app.json` removes the precise permission.
- Round coordinates to two decimals before saving or sending them. Never log them.
- Turn off Android's backup, which would copy the saved places to the person's Google account.
- Removing a place also removes its saved weather. A new position of the phone replaces the last one.

## Consequences

- The position doesn't follow the person: they press the button again after moving.
- Places, favourite currencies and the language are not restored from a backup on a new phone.
- Expo Go has its own permissions, so the approximate-only request can only be checked in a real build.
