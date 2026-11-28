import { del } from "@vercel/blob"
import { db } from "./db"

/**
 * True if `url` points at Vercel Blob storage (where our uploads go).
 * Used to reject arbitrary URLs submitted as track files or artwork.
 */
export function isBlobStorageUrl(url: unknown): url is string {
  if (typeof url !== "string") return false
  try {
    const u = new URL(url)
    return u.protocol === "https:" && u.hostname.endsWith(".public.blob.vercel-storage.com")
  } catch {
    return false
  }
}

/**
 * Delete blobs, but only those no track or release still references.
 *
 * Call this AFTER removing the database rows that used the files. Without
 * the reference check, a user could create a release pointing at someone
 * else's file URL (they're public), delete it, and wipe the other file.
 */
export async function deleteBlobsIfUnused(urls: Array<string | null | undefined>) {
  const unique = [...new Set(urls.filter((u): u is string => !!u))]

  await Promise.all(unique.map(async (url) => {
    try {
      const [trackRefs, releaseRefs] = await Promise.all([
        db.track.count({ where: { fileUrl: url } }),
        db.release.count({ where: { artworkUrl: url } }),
      ])
      if (trackRefs + releaseRefs > 0) {
        console.warn(`Not deleting blob still in use (${trackRefs} tracks, ${releaseRefs} releases)`)
        return
      }
      await del(url)
    } catch (error) {
      console.error("Failed to delete blob:", error)
    }
  }))
}
