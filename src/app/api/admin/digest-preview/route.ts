import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"
import { requireAdmin } from "@/lib/admin"
import { getArtistWeek, hasActivity, renderDigest } from "@/lib/digest"

// GET /api/admin/digest-preview?username=x  - shows the weekly email an artist
// would get right now (defaults to yourself). Sends nothing.
export async function GET(request: NextRequest) {
  const { session, error } = await requireAdmin()
  if (error) return error

  const username = request.nextUrl.searchParams.get("username")
  const user = username
    ? await db.user.findUnique({ where: { username }, select: { id: true } })
    : await db.user.findFirst({ where: { email: { equals: session.user?.email ?? "", mode: "insensitive" } }, select: { id: true } })
  if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 })

  const week = await getArtistWeek(user.id, new Date(Date.now() - 7 * 24 * 60 * 60 * 1000))
  if (!week) return NextResponse.json({ error: "User not found" }, { status: 404 })

  const { subject, html } = renderDigest(week)
  const banner = `<div style="font-family:monospace;background:#ffffcc;border:1px solid #cc0;padding:8px;margin:0 0 10px 0;">
    Preview for <b>${week.username}</b>. Subject: <b>${subject.replace(/</g, "&lt;")}</b>.
    ${hasActivity(week) ? "Would be sent." : "No activity this week, so <b>no email would be sent</b>."}
  </div>`
  return new NextResponse(banner + html, { headers: { "Content-Type": "text/html; charset=utf-8" } })
}
