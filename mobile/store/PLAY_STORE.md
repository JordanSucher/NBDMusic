# Google Play submission: nbd

Everything to paste into the Play Console, in the order the Console asks.
Files in this folder: `icon-512.png`, `feature-graphic-1024x500.png`.
Release bundle: `mobile/android/app/build/outputs/bundle/release/app-release.aab`
(built and signed with the upload key; not committed).

---

## 1. Create app

| Field | Value |
|---|---|
| App name | `nbd: release the music` |
| Default language | English (United States) |
| App or game | App |
| Free or paid | Free (can't be changed to paid later) |
| Declarations | Tick both (Developer Program Policies, US export laws) |

## 2. Store listing (Grow → Store presence → Main store listing)

**App name** (30 max): `nbd: release the music`

**Short description** (80 max):
> Share demos, song journals and phone recordings with friends. No big deal.

**Full description** (4000 max):
> nbd is a home for the songs that usually stay on your phone.
>
> Demos, voice memos, 4-track tapes, song journals, a lullaby you wrote last night, a birthday song for a friend. Upload it, call it done, and let the people you care about hear it. No big deal.
>
> RELEASE THE MUSIC
> • Upload singles, EPs, albums or demos with artwork, lyrics and tags
> • Your own profile with all your releases
> • Simple stats: see how many people listened
>
> LISTEN
> • Browse new releases and artists, or shuffle everything
> • Like songs and build playlists; share playlists with a link
> • Follow friends and catch their new releases
> • Keeps playing with your screen off, with lock-screen controls
>
> A KIND PLACE
> nbd is made for unfinished, personal music, so there are no public comments. Report anything that breaks the rules, block anyone you don't want to hear from, and delete your account whenever you like.

**App icon:** `icon-512.png` · **Feature graphic:** `feature-graphic-1024x500.png`

**Phone screenshots** (2–8, take them on your phone in the app):
1. Home / new releases
2. A release page with a song playing
3. The lock screen or notification shade showing playback controls
4. Liked Songs or a playlist
5. A profile page

**Store settings:** Category **Music & Audio** · Contact email `jsucher@gmail.com` · Website `https://www.nbdmusic.com`

## 3. App content (Policy → App content)

### Privacy policy
`https://www.nbdmusic.com/privacy`

### App access
"All or some functionality is restricted" → add instructions:
> Browsing and listening work without an account. Uploading, liking, playlists, following, reporting, blocking and account deletion need a login. Demo account: email `<create one>` / password `<…>`.

Create a real demo account on nbdmusic.com first (with a release uploaded, so reviewers see the owner features). Don't use your own account.

### Ads
"No, my app does not contain ads."

### Content rating (IARC questionnaire)
- Category: **All Other App Types** (it's a music app, not a game)
- Violence / sexuality / language / controlled substances / gambling (as content *you* provide): **No**
- Allows public sharing of nudity: **No** · Allows public sharing of graphic violence: **No** (both banned by the Terms of Use, enforced via report/block)
- **Users can interact or exchange content: Yes** (user-uploaded music, lyrics, descriptions, playlists)
- Shares user's location: No · Digital purchases: No · Unrestricted internet: No

Expect a **Teen / 12+** style rating. (Answering "yes" to nudity or graphic violence gives Mature 17+.)

### Target audience
Terms of Use say 13+. Choose **13–15, 16–17, 18+**, or only **18+** to keep review simpler (under-18 audiences get extra scrutiny for apps with user content). Do **not** select under 13. Answer "No" to "appeal to children".

### Data safety
Data is **encrypted in transit** (HTTPS): Yes. Users can **request deletion**: Yes. **Delete account URL:** `https://www.nbdmusic.com/delete-account` (public page with the steps and what's deleted/kept). Account creation: **username and password**.

Hosting, storage and email providers (Vercel, Neon, Resend) count as service providers, not "sharing".

| Data type (Play category) | Collected | Shared | Optional? | Purposes |
|---|---|---|---|---|
| Personal info → **Email address** | Yes | No | Required | Account management, App functionality, Developer communications (weekly email, password reset) |
| Personal info → **User IDs** (username) | Yes | No | Required | Account management, App functionality |
| Personal info → **Name** (optional display name) | Yes | No | Optional | App functionality |
| Personal info → **Other info** (bio, website link) | Yes | No | Optional | App functionality |
| Audio → **Music files** / **Other audio files** (uploads) | Yes | No | Optional | App functionality |
| Photos and videos → **Photos** (release artwork) | Yes | No | Optional | App functionality |
| App activity → **App interactions** (plays, likes, follows, playlists, blocks) | Yes | No | Required (plays) | App functionality, Analytics (play counts, artist stats) |
| App activity → **Other user-generated content** (titles, descriptions, lyrics, tags, reports) | Yes | No | Optional | App functionality |
| Device or other IDs (**IP address and browser info recorded with each play**) | Yes | No | Required | Analytics, Fraud prevention / security |

Check these against your own judgment:
- **IP addresses.** Google has no exact category for them. "Device or other IDs" is the closest fit for what the plays log records.
- **WhatsApp release alerts.** When someone publishes, the release title, username and link are posted to the nbd WhatsApp group. That information is already public on the site. Google exempts sharing that users initiate and expect, but if you'd rather be strict, mark "User IDs" as **shared** for "App functionality".

### Foreground service permissions
The app declares `FOREGROUND_SERVICE_MEDIA_PLAYBACK`. Choose **Media playback**:
> Keeps music the user started playing going when the screen is off or the app is in the background, and shows playback controls in the notification and on the lock screen. Starts only when the user presses play.

Google may ask for a **video link**. Record a 20-second screen recording: play a song, lock the phone, and show it still playing with the lock-screen controls. Upload it as an unlisted YouTube video.

### Other declarations
News app: No · Health: No · Financial features: No · Government app: No · COVID-19: No · Data deletion: covered above.

## 4. Testing and release

1. **Internal testing** (Test and release → Testing → Internal testing): create a release, upload `app-release.aab`, add yourself as a tester, then open the opt-in link on your phone and install from the Play Store. This works immediately and with Advanced Protection on.
2. **Play App Signing:** accept when asked. Google keeps the app signing key; yours is the **upload key**.
3. **Closed testing:** new personal accounts usually have to run a closed test with a minimum number of testers for a minimum period (the Console's dashboard shows the exact numbers) before **Production** unlocks. Invite friends from the community. Testers need a Google account and must opt in via the link.
4. **Production:** once unlocked, promote the tested release and submit for review.

**Release notes (v1.0):**
> First release of nbd for Android: listen, upload and share music, with background playback and lock-screen controls.

## 5. Future updates

Most changes (anything on the website) reach app users instantly with no new release. Only changes in `mobile/` (native settings, plugins, icons) need a new bundle:

1. Bump `versionCode` (must increase every upload) and `versionName` in `mobile/android/app/build.gradle`
2. `cd mobile && npx cap sync android && cd android && ./gradlew bundleRelease`
   (needs `android/keystore.properties` pointing at the upload key; see below)
3. Upload the new `.aab` to a track and roll out

`mobile/android/keystore.properties` (never commit; already git-ignored):
```
storeFile=/absolute/path/to/nbd-upload.jks
storePassword=<password>
keyAlias=upload
keyPassword=<password>
```
