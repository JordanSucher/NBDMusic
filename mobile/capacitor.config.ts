import type { CapacitorConfig } from '@capacitor/cli'

// The app is a native shell around the live site, so web updates reach app
// users immediately without a new store release. The bundled www/ folder is
// only an offline fallback page.
const config: CapacitorConfig = {
  appId: 'com.nbdmusic.app',
  appName: 'nbd',
  webDir: 'www',
  server: {
    url: 'https://www.nbdmusic.com',
    // Keep these inside the app; any other link opens in the system browser
    allowNavigation: ['www.nbdmusic.com', 'nbdmusic.com'],
    errorPath: 'offline.html',
  },
  backgroundColor: '#f5f5f5',
  android: {
    // No mixed content, no remote debugging in release builds
    allowMixedContent: false,
  },
  ios: {
    contentInset: 'automatic',
    // Audio keeps playing with the ringer switch on silent, like other music apps
    preferredContentMode: 'mobile',
  },
  plugins: {
    // Lock-screen / notification controls; on Android starts a media
    // playback foreground service while music plays so it survives the screen locking
    MediaSession: {},
  },
}

export default config
