# 10. Focus turns with the phone and fills the screen

Date: 2026-12-30. Status: accepted.

## Context

People put the phone sideways on a desk to see the time from afar. The app is locked upright. The dark view also left a black stripe at the bottom: the page kept its height when the tabs were hidden, and the tabs' navigator keeps a margin for the phone's own bar.

## Decision

- The app stays locked upright in `app.json`. `useOrientation` frees the screens only while Focus is shown, with the `orientation` option of the navigator. No package is added.
- Focus turns off the navigator's margin on Android and draws its image on the whole screen, behind the tabs. `AboveTabBar` keeps its controls above them.
- The tabs take the colours of the focus theme on this screen only. Their background is a veil, so the image is seen through it.
- The dark view is its own layout, instead of the same page with hidden controls: the time moves to the middle of the screen.

## Consequences

- On iOS, the sideways directions must be listed in `ios.infoPlist`, or the system refuses to turn. This was not tried on an iPhone.
- iOS 26 and later draw the background of the tabs themselves, and ignore the veil.
- `AboveTabBar` uses an experimental part of `react-native-screens`, the same one that the navigator uses. Check it when Expo is updated.
