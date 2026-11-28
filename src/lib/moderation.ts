import { db } from "./db"
import { deleteBlobsIfUnused } from "./blob"

/** Every stored file (tracks + artwork) belonging to the given releases. */
async function releaseFileUrls(where: { id: string } | { userId: string }) {
  const releases = await db.release.findMany({
    where,
    select: { artworkUrl: true, tracks: { select: { fileUrl: true } } },
  })
  return releases.flatMap(r => [r.artworkUrl, ...r.tracks.map(t => t.fileUrl)])
}

/**
 * Permanently delete a user and everything they own. Releases, tracks,
 * playlists, likes, follows, plays and blocks cascade in the database.
 * Returns a cleanup function for their files; run it after responding.
 */
export async function deleteUserAndContent(userId: string) {
  const user = await db.user.findUnique({ where: { id: userId }, select: { email: true } })
  if (!user) return null
  const fileUrls = await releaseFileUrls({ userId })
  await db.$transaction([
    db.passwordResetToken.deleteMany({ where: { email: { equals: user.email, mode: "insensitive" } } }),
    db.user.delete({ where: { id: userId } }),
  ])
  return () => deleteBlobsIfUnused(fileUrls)
}

/** Delete one release (tracks cascade). Returns a file-cleanup function. */
export async function deleteReleaseAndContent(releaseId: string) {
  const fileUrls = await releaseFileUrls({ id: releaseId })
  await db.release.delete({ where: { id: releaseId } })
  return () => deleteBlobsIfUnused(fileUrls)
}
