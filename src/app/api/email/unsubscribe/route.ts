import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"
import { verifyUnsubscribeToken } from "@/lib/digest"

// POST /api/email/unsubscribe?u=<userId>&t=<token>
// Used by mail apps' one-click unsubscribe and by the /unsubscribe page's button.
export async function POST(request: NextRequest) {
  const u = request.nextUrl.searchParams.get("u") || ""
  const t = request.nextUrl.searchParams.get("t") || ""
  if (!u || !t || !verifyUnsubscribeToken(u, t)) {
    return NextResponse.json({ error: "Invalid unsubscribe link" }, { status: 400 })
  }
  await db.user.updateMany({ where: { id: u }, data: { weeklyDigest: false } })

  // Browser form submit: show the confirmation page. Mail apps just need a 2xx.
  if ((request.headers.get("accept") || "").includes("text/html")) {
    return NextResponse.redirect(new URL("/unsubscribe?done=1", request.url), 303)
  }
  return NextResponse.json({ unsubscribed: true })
}
