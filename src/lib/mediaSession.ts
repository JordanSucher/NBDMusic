// Lock-screen / notification media controls.
//
// In the browser this is the standard Media Session API. Inside the native
// iOS/Android app (Capacitor, see /mobile), the app injects `window.Capacitor`
// and we use its MediaSession plugin instead. On Android that also runs a
// media-playback foreground service so music keeps playing with the screen off.

type Action = "play" | "pause" | "previoustrack" | "nexttrack" | "seekto"
type ActionDetails = { seekTime?: number | null }
interface Metadata {
  title: string
  artist: string
  album: string
  artwork: { src: string; sizes?: string; type?: string }[]
}
interface Position { duration: number; playbackRate: number; position: number }

interface NativeMediaSession {
  setMetadata(options: Metadata): Promise<void>
  setPlaybackState(options: { playbackState: "none" | "paused" | "playing" }): Promise<void>
  setPositionState(options: Partial<Position>): Promise<void>
  setActionHandler(options: { action: Action }, handler: ((details: ActionDetails) => void) | null): Promise<void>
}

interface CapacitorGlobal {
  isNativePlatform?: () => boolean
  registerPlugin?: <T>(name: string) => T
  Plugins?: Record<string, unknown>
}

let native: NativeMediaSession | null | undefined

/** The native plugin when running inside the app, otherwise null. */
function nativePlugin(): NativeMediaSession | null {
  if (native !== undefined) return native
  native = null
  if (typeof window === "undefined") return native
  const cap = (window as unknown as { Capacitor?: CapacitorGlobal }).Capacitor
  if (cap?.isNativePlatform?.()) {
    native = (cap.registerPlugin?.<NativeMediaSession>("MediaSession")
      ?? (cap.Plugins?.MediaSession as NativeMediaSession | undefined)) ?? null
  }
  return native
}

/** True when running inside the native iOS/Android app. */
export function isNativeApp(): boolean {
  if (typeof window === "undefined") return false
  const cap = (window as unknown as { Capacitor?: CapacitorGlobal }).Capacitor
  return !!cap?.isNativePlatform?.()
}

const web = () => (typeof navigator !== "undefined" && "mediaSession" in navigator ? navigator.mediaSession : null)
const ignore = (e: unknown) => console.log("MediaSession call failed:", e)

export const mediaSession = {
  available(): boolean {
    return !!nativePlugin() || !!web()
  },

  setMetadata(metadata: Metadata) {
    const n = nativePlugin()
    if (n) return void n.setMetadata(metadata).catch(ignore)
    const w = web()
    if (w) w.metadata = new MediaMetadata(metadata)
  },

  setPlaybackState(state: "playing" | "paused") {
    const n = nativePlugin()
    if (n) return void n.setPlaybackState({ playbackState: state }).catch(ignore)
    const w = web()
    if (w) w.playbackState = state
  },

  /** Pass nothing to clear the position (e.g. when the track changes). */
  setPositionState(position?: Position) {
    const n = nativePlugin()
    if (n) return void n.setPositionState(position ?? {}).catch(ignore)
    const w = web()
    if (w) {
      try { w.setPositionState(position) } catch (e) { ignore(e) }
    }
  },

  setActionHandler(action: Action, handler: (details: ActionDetails) => void) {
    const n = nativePlugin()
    if (n) return void n.setActionHandler({ action }, handler).catch(ignore)
    const w = web()
    if (w) {
      try { w.setActionHandler(action, handler as MediaSessionActionHandler) } catch (e) { ignore(e) }
    }
  },
}
