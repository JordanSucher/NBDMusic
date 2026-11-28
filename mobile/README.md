# nbd mobile app (iOS + Android)

A [Capacitor](https://capacitorjs.com) shell that loads **https://www.nbdmusic.com**.
Website changes reach app users immediately; you only need a new store release
when something in this folder changes (native settings, plugins, icons).

What's native:
- **Background playback + lock-screen controls.** `@capgo/capacitor-media-session`.
  On Android it runs a media-playback foreground service while music plays.
  On iOS the `audio` background mode is on and the audio session is set to
  playback at launch (`ios/App/App/AppDelegate.swift`). The website talks to
  the plugin through `src/lib/mediaSession.ts`.
- App icon and splash screen (sources in `assets/`, regenerate with `npm run assets`).
- `www/offline.html` shows when the site can't be reached.

App ID: `com.nbdmusic.app` (permanent once published).

## Setup

```sh
cd mobile
npm install
npx cap sync          # after changing capacitor.config.ts or plugins
```

## Android

Needs Android Studio (or the Android SDK + JDK 21).

```sh
npm run android:build                 # debug APK: android/app/build/outputs/apk/debug/app-debug.apk
npm run open:android                  # open in Android Studio
```

To publish: in Android Studio, **Build > Generate Signed App Bundle** (.aab),
create an upload key and keep it safe (you can't update the app without it),
then upload to the Google Play Console. Bump `versionCode`/`versionName` in
`android/app/build.gradle` for each release. New personal developer accounts
must run a closed test with testers before going public.

## iOS

Needs a Mac with Xcode and an Apple Developer account ($99/year).

```sh
npm run open:ios                      # opens Xcode
```

In Xcode: select the **App** target > **Signing & Capabilities**, choose your
team (the bundle ID is already `com.nbdmusic.app`). Run on your iPhone to test,
then **Product > Archive > Distribute App** to upload to App Store Connect.
Bump the version and build number in the target's **General** tab per release.

Test before submitting: start a song, lock the phone, and check it keeps
playing and the lock-screen play/pause/next/scrub controls work.

## Store listing checklist

- Privacy policy: https://www.nbdmusic.com/privacy
- Terms / EULA: https://www.nbdmusic.com/terms
- Support / contact email: jsucher@gmail.com
- Demo account for the reviewers (log in, play, upload, report, block, delete account)
- Account deletion: Profile page > Delete account
- Reporting / blocking: "Report" on releases and profiles, "Block" on profiles; review at /admin/reports
- Screenshots: iPhone 6.9" and 6.5", Android phone
- Apple's privacy questionnaire: email, user content, usage data (plays), linked to the user, not used for tracking
- The icon was upscaled from a 512px original; a 1024px original will look sharper
