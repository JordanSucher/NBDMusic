import { NextRequest, NextResponse, after } from "next/server"
import { db } from "@/lib/db"
import { requireAdmin } from "@/lib/admin"
import { deleteReleaseAndContent, deleteUserAndContent } from "@/lib/moderation"

// PATCH /api/admin/reports/[id]  { action: "dismiss" | "remove" }
// "remove" deletes the reported release, or the reported user's whole account.
// Either way, every open report on the same target is closed.
export async function PATCH(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { session, error } = await requireAdmin()
  if (error) return error

  const { id } = await context.params
  const { action } = await request.json().catch(() => ({}))
  if (action !== "dismiss" && action !== "remove") {
    return NextResponse.json({ error: "Invalid action" }, { status: 400 })
  }

  const report = await db.report.findUnique({ where: { id } })
  if (!report) return NextResponse.json({ error: "Report not found" }, { status: 404 })

  if (action === "remove") {
    let cleanup: (() => Promise<void>) | null = null
    if (report.targetType === "release") {
      if (await db.release.findUnique({ where: { id: report.targetId }, select: { id: true } })) {
        cleanup = await deleteReleaseAndContent(report.targetId)
      }
    } else {
      const target = await db.user.findUnique({ where: { id: report.targetId }, select: { email: true } })
      if (target?.email.toLowerCase() === session.user?.email?.toLowerCase()) {
        return NextResponse.json({ error: "You can't remove your own account here" }, { status: 400 })
      }
      if (target) cleanup = await deleteUserAndContent(report.targetId)
    }
    if (cleanup) after(cleanup)
  }

  const { count } = await db.report.updateMany({
    where: { targetType: report.targetType, targetId: report.targetId, status: "open" },
    data: { status: action === "remove" ? "removed" : "dismissed", resolvedAt: new Date() },
  })

  return NextResponse.json({ resolved: count })
}
