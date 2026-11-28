import crypto from "crypto"
import { db } from "./db"
import { sendEmail } from "./email"
import { SITE_NAME, SITE_URL } from "./site"

const DAY = 24 * 60 * 60 * 1000

export interface ArtistWeek {
  userId: string
  username: string
  email: string
  plays: number
  listeners: number
  likes: number
  newFollowers: string[]
  topTracks: { title: string; release: string; plays: number }[]
}

// ---------- unsubscribe links ----------

function unsubscribeToken(userId: string) {
  const secret = process.env.NEXTAUTH_SECRET || "dev-secret"
  return crypto.createHmac("sha256", secret).update(`digest-unsubscribe:${userId}`).digest("hex").slice(0, 32)
}

export function verifyUnsubscribeToken(userId: string, token: string) {
  const expected = unsubscribeToken(userId)
  return token.length === expected.length && crypto.timingSafeEqual(Buffer.from(token), Buffer.from(expected))
}

function baseUrl() {
  return process.env.BASE_URL || process.env.NEXTAUTH_URL || SITE_URL
}

const unsubscribeQuery = (userId: string) => `u=${encodeURIComponent(userId)}&t=${unsubscribeToken(userId)}`

/** Page with an "Unsubscribe" button (link in the email body). */
export function unsubscribeUrl(userId: string) {
  return `${baseUrl()}/unsubscribe?${unsubscribeQuery(userId)}`
}

/** Endpoint mail apps POST to for one-click unsubscribe (List-Unsubscribe header). */
export function unsubscribeApiUrl(userId: string) {
  return `${baseUrl()}/api/email/unsubscribe?${unsubscribeQuery(userId)}`
}

// ---------- gathering the week ----------

/** One artist's activity from other people since `since`. */
export async function getArtistWeek(userId: string, since: Date): Promise<ArtistWeek | null> {
  const user = await db.user.findUnique({ where: { id: userId }, select: { id: true, username: true, email: true } })
  if (!user) return null

  const [listens, likes, followers] = await Promise.all([
    // Plays by anyone except the artist themselves
    db.listen.findMany({
      where: {
        listenedAt: { gte: since },
        track: { release: { userId } },
        OR: [{ userId: null }, { userId: { not: userId } }],
      },
      select: { userId: true, ipAddress: true, track: { select: { title: true, release: { select: { title: true } } } } },
    }),
    // Songs added to someone else's Liked Songs
    db.playlistTrack.count({
      where: {
        addedAt: { gte: since },
        track: { release: { userId } },
        playlist: { isSystem: true, userId: { not: userId } },
      },
    }),
    db.follow.findMany({
      where: { followingId: userId, createdAt: { gte: since } },
      select: { follower: { select: { username: true } } },
      orderBy: { createdAt: "asc" },
    }),
  ])

  const listeners = new Set(listens.map(l => l.userId ?? `ip:${l.ipAddress ?? "unknown"}`))
  const byTrack = new Map<string, { title: string; release: string; plays: number }>()
  for (const l of listens) {
    const key = `${l.track.release.title}\u0000${l.track.title}`
    const entry = byTrack.get(key) ?? { title: l.track.title, release: l.track.release.title, plays: 0 }
    entry.plays++
    byTrack.set(key, entry)
  }

  return {
    userId: user.id,
    username: user.username,
    email: user.email,
    plays: listens.length,
    listeners: listeners.size,
    likes,
    newFollowers: followers.map(f => f.follower.username),
    topTracks: [...byTrack.values()].sort((a, b) => b.plays - a.plays).slice(0, 3),
  }
}

export const hasActivity = (w: ArtistWeek) => w.plays + w.likes + w.newFollowers.length > 0

// ---------- the email ----------

const esc = (s: string) =>
  s.replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!)
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`

export function renderDigest(w: ArtistWeek) {
  const parts = [
    w.plays && plural(w.plays, "play"),
    w.likes && plural(w.likes, "like"),
    w.newFollowers.length && plural(w.newFollowers.length, "new follower"),
  ].filter(Boolean) as string[]
  const subject = `Your week on ${SITE_NAME}: ${parts.join(", ")}`
  const profileUrl = `${baseUrl()}/user/${encodeURIComponent(w.username)}/stats`
  const unsub = unsubscribeUrl(w.userId)

  const statLine = (label: string, value: string) =>
    `<tr><td style="padding:2px 16px 2px 0;">${label}</td><td style="padding:2px 0;"><strong>${value}</strong></td></tr>`

  const html = `<!DOCTYPE html>
<html><head><meta charset="utf-8"><title>${esc(subject)}</title></head>
<body style="font-family:'Courier New',monospace;font-size:13px;color:#000;background:#fff;margin:0;padding:20px;line-height:1.5;">
  <div style="border:2px solid #000;padding:15px;max-width:600px;">
    <div style="border-bottom:2px solid #000;padding-bottom:10px;margin-bottom:15px;">
      <div style="font-size:16px;font-weight:bold;">${esc(SITE_NAME)}</div>
      <div style="font-size:10px;">release the music!</div>
    </div>
    <p style="margin:0 0 12px 0;">Hi ${esc(w.username)}, here's how your music did this week:</p>
    <table style="border-collapse:collapse;margin:0 0 12px 0;font-family:inherit;font-size:13px;">
      ${statLine("Plays", `${w.plays}${w.listeners ? ` (${plural(w.listeners, "listener")})` : ""}`)}
      ${statLine("Likes", String(w.likes))}
      ${statLine("New followers", w.newFollowers.length ? esc(w.newFollowers.join(", ")) : "0")}
    </table>
    ${w.topTracks.length ? `
    <p style="margin:0 0 4px 0;"><strong>Most played</strong></p>
    <ol style="margin:0 0 12px 0;padding-left:20px;">
      ${w.topTracks.map(t => `<li>${esc(t.title)} <span style="color:#666;">(${esc(t.release)})</span>: ${plural(t.plays, "play")}</li>`).join("\n      ")}
    </ol>` : ""}
    <p style="margin:0 0 15px 0;"><a href="${profileUrl}" style="color:#0000ff;">See your stats</a> · <a href="${baseUrl()}/upload" style="color:#0000ff;">Upload something new</a></p>
    <div style="border-top:1px solid #ccc;padding-top:10px;font-size:10px;color:#666;">
      You get this because you've released music on ${esc(SITE_NAME)}.
      <a href="${unsub}" style="color:#666;">Unsubscribe</a> from weekly emails.
    </div>
  </div>
</body></html>`

  const text = [
    `Hi ${w.username}, here's how your music did this week on ${SITE_NAME}:`,
    ``,
    `Plays: ${w.plays}${w.listeners ? ` (${plural(w.listeners, "listener")})` : ""}`,
    `Likes: ${w.likes}`,
    `New followers: ${w.newFollowers.length ? w.newFollowers.join(", ") : 0}`,
    ...(w.topTracks.length ? ["", "Most played:", ...w.topTracks.map((t, i) => `${i + 1}. ${t.title} (${t.release}): ${plural(t.plays, "play")}`)] : []),
    ``,
    `Your stats: ${profileUrl}`,
    `Unsubscribe from weekly emails: ${unsub}`,
  ].join("\n")

  return { subject, html, text }
}

// ---------- the weekly run ----------

/**
 * Email every opted-in artist who had activity in the past 7 days.
 * Safe to run twice: anyone emailed in the last 6 days is skipped.
 */
export async function runWeeklyDigest(now = new Date()) {
  const since = new Date(now.getTime() - 7 * DAY)
  const artists = await db.user.findMany({
    where: {
      weeklyDigest: true,
      releases: { some: {} },
      OR: [{ lastDigestSentAt: null }, { lastDigestSentAt: { lt: new Date(now.getTime() - 6 * DAY) } }],
    },
    select: { id: true },
  })

  let sent = 0, quiet = 0, failed = 0
  for (const { id } of artists) {
    try {
      const week = await getArtistWeek(id, since)
      if (!week || !hasActivity(week)) { quiet++; continue }
      const { subject, html, text } = renderDigest(week)
      const ok = await sendEmail({
        to: week.email, subject, html, text,
        headers: {
          // One-click unsubscribe from the mail app's own button
          "List-Unsubscribe": `<${unsubscribeApiUrl(id)}>`,
          "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
        },
      })
      if (ok) {
        sent++
        await db.user.update({ where: { id }, data: { lastDigestSentAt: now } })
      } else {
        failed++
      }
      await new Promise(r => setTimeout(r, 600)) // stay under Resend's rate limit
    } catch (error) {
      failed++
      console.error("Weekly digest failed for one artist:", error)
    }
  }

  console.log(`Weekly digest: ${sent} sent, ${quiet} quiet, ${failed} failed, of ${artists.length} artists`)
  return { sent, quiet, failed, artists: artists.length }
}
