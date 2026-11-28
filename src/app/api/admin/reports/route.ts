import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"
import { requireAdmin } from "@/lib/admin"

// GET /api/admin/reports?status=open - reports with a description of what was reported
export async function GET(request: NextRequest) {
  const { error } = await requireAdmin()
  if (error) return error

  const status = request.nextUrl.searchParams.get("status") || "open"
  const reports = await db.report.findMany({
    where: status === "all" ? {} : { status },
    orderBy: { createdAt: "desc" },
    take: 200,
    include: { reporter: { select: { username: true } } },
  })

  const releaseIds = reports.filter(r => r.targetType === "release").map(r => r.targetId)
  const userIds = reports.filter(r => r.targetType === "user").map(r => r.targetId)
  const [releases, users] = await Promise.all([
    db.release.findMany({ where: { id: { in: releaseIds } }, select: { id: true, title: true, user: { select: { username: true } } } }),
    db.user.findMany({ where: { id: { in: userIds } }, select: { id: true, username: true } }),
  ])
  const releaseById = new Map(releases.map(r => [r.id, r]))
  const userById = new Map(users.map(u => [u.id, u]))

  return NextResponse.json({
    reports: reports.map(r => {
      const release = r.targetType === "release" ? releaseById.get(r.targetId) : undefined
      const user = r.targetType === "user" ? userById.get(r.targetId) : undefined
      return {
        id: r.id,
        targetType: r.targetType,
        targetId: r.targetId,
        reason: r.reason,
        details: r.details,
        status: r.status,
        createdAt: r.createdAt,
        reporter: r.reporter?.username ?? null,
        target: release
          ? { exists: true, label: `${release.title} by ${release.user.username}`, url: `/release/${release.id}` }
          : user
            ? { exists: true, label: user.username, url: `/user/${encodeURIComponent(user.username)}` }
            : { exists: false, label: "(already deleted)", url: null },
      }
    }),
  })
}
