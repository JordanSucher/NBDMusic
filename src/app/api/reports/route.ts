import { NextRequest, NextResponse, after } from "next/server"
import { db } from "@/lib/db"
import { getCurrentUser } from "@/lib/session"
import { sendEmail } from "@/lib/email"
import { REPORT_REASONS, type ReportReason } from "@/lib/reports"

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!)

// POST - report a release or a user for moderator review
export async function POST(request: NextRequest) {
  try {
    const reporter = await getCurrentUser()
    if (!reporter) {
      return NextResponse.json({ error: "You must be logged in to report content" }, { status: 401 })
    }

    const { targetType, targetId, reason, details } = await request.json().catch(() => ({}))
    if (!["release", "user"].includes(targetType) || typeof targetId !== "string" ||
        !REPORT_REASONS.includes(reason as ReportReason)) {
      return NextResponse.json({ error: "Invalid report" }, { status: 400 })
    }

    // Make sure the target exists, and describe it for the moderator
    let label: string | null = null
    if (targetType === "release") {
      const release = await db.release.findUnique({
        where: { id: targetId }, select: { title: true, user: { select: { username: true } } }
      })
      if (release) label = `release "${release.title}" by ${release.user.username}`
    } else {
      const user = await db.user.findUnique({ where: { id: targetId }, select: { username: true } })
      if (user) label = `user ${user.username}`
    }
    if (!label) {
      return NextResponse.json({ error: "Not found" }, { status: 404 })
    }

    // One open report per person per target is enough
    const existing = await db.report.findFirst({
      where: { reporterId: reporter.id, targetType, targetId, status: "open" }
    })
    if (!existing) {
      await db.report.create({
        data: {
          targetType, targetId, reason,
          details: typeof details === "string" && details.trim() ? details.trim().slice(0, 2000) : null,
          reporterId: reporter.id,
        }
      })

      // Let admins know so reports are handled quickly (app stores expect ~24h)
      const admins = (process.env.ADMIN_EMAILS || "").split(",").map(e => e.trim()).filter(Boolean)
      const baseUrl = process.env.BASE_URL || process.env.NEXTAUTH_URL || ""
      after(async () => {
        for (const to of admins) {
          await sendEmail({
            to,
            subject: `New report: ${reason}`,
            html: `<p>${escapeHtml(reporter.username)} reported ${escapeHtml(label!)} for <strong>${escapeHtml(reason)}</strong>.</p>` +
              (details ? `<p>${escapeHtml(String(details).slice(0, 2000))}</p>` : "") +
              `<p><a href="${baseUrl}/admin/reports">Review reports</a></p>`,
          })
        }
      })
    }

    return NextResponse.json({ message: "Thanks, we'll review this report." }, { status: 201 })
  } catch (error) {
    console.error("Error creating report:", error)
    return NextResponse.json({ error: "Failed to submit report" }, { status: 500 })
  }
}
