# Mahjong Hand Coach

An offline coach for American Mah Jongg (NMJL rules). Tap in your opening hand to get the 3 lines it fits best, with what to keep, what to pass in the Charleston, and why. Everything runs on the phone: no internet, no account, no AI calls.

## What's inside

- `App.js`: the screens (Coach, Learn, My card, History)
- `src/engine.js`: the offline analysis engine
- `src/content.js`: the lessons and the help text for typing card lines
- `scripts/test-engine.mjs`: a quick engine check (`npm test`)

## Try it on your phone (needs a computer)

```bash
npm install
npx expo start
```

Scan the QR code with the **Expo Go** app. This is for testing only: Expo Go loads the app from your computer.

## Build the real app (works fully offline)

These are the same Expo / EAS steps as any Claude-built app:

1. Make a free Expo account, then `npm install -g eas-cli` and `eas login`.
2. `eas init` links the project to your Expo account.
3. **Android test install (no store needed):** `eas build -p android --profile preview` gives you an APK link. Open it on your phone and install.
4. **Store builds:**
   - `eas build -p ios --profile production` and `eas build -p android --profile production`
   - `eas submit -p ios` and `eas submit -p android`
   - You need an Apple Developer account ($99/yr) and a Google Play Console account ($25 one-time).
   - New personal Play accounts need a 14-day closed test with 12+ testers before a public release.

The bundle ID / package is `com.byron.mahjonghandcoach`. Change it in `app.json` before your first store build if you want a different one.

## Card lines

The NMJL card changes every year and isn't included. Type your own card's lines on the **My card** tab (the format is explained there). Without a card, the coach ranks card *sections* (2468, Like Numbers, Winds & Dragons, …) instead of exact lines.

## Web / home-screen version

`site/` is the built web app (Expo web export plus offline support), served by Netlify. Open it in Chrome on Android, then ⋮ → Add to Home screen. After one online visit it works offline.
