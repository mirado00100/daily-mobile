# Daily

Everyday information on Android and iOS, in French or English. It sums up the day in one sentence, shows the weather of your places, and converts currencies, also offline.

## Run it

You need Node.js 22 or later, and [Expo Go](https://expo.dev/go) on your phone.

```sh
npm install
npm start
```

Scan the code with Expo Go, with the phone and the computer on the same network. If they can't reach each other, run `npm start -- --tunnel`.

## Build the Android app on a Mac

Expo Go is slower than the real app, so measure performance on a release build. It needs about 8 GB:

```sh
brew install openjdk@17
brew install --cask android-commandlinetools
sdkmanager --sdk_root="$HOME/Library/Android/sdk" "platform-tools" "platforms;android-37.0" "build-tools;37.0.0" "ndk;27.1.12297006"
```

`sdkmanager` needs `JAVA_HOME`, and asks you to accept Google's licence. Then connect a phone with USB debugging on, and run:

```sh
npm run release:android
```

This builds the app and installs it. It is signed with a test key, so it can't be published on Google Play.

## Change the background sounds

The sounds of Focus are the files named `focus-`. Replace the files in `assets/sounds`, and set their volumes in `src/theme/sounds.ts`. The current ones are placeholders made by `node scripts/make-sounds.mjs`.

## Check it

```sh
npm run check
```

The plan is in [docs/spec.md](docs/spec.md), and decisions are in [docs/adr](docs/adr).
