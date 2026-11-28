import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"
import { getCurrentUser } from "@/lib/session"

async function resolve(request: NextRequest) {
  const me = await getCurrentUser()
  if (!me) return { error: NextResponse.json({ error: "You must be logged in" }, { status: 401 }) }
  const username = request.nextUrl.searchParams.get("username")
  const target = username ? await db.user.findUnique({ where: { username }, select: { id: true } }) : null
  if (!target) return { error: NextResponse.json({ error: "User not found" }, { status: 404 }) }
  if (target.id === me.id) return { error: NextResponse.json({ error: "You can't block yourself" }, { status: 400 }) }
  return { me, target }
}

// POST /api/blocks?username=x - block a user: hide their content and remove follows both ways
export async function POST(request: NextRequest) {
  const r = await resolve(request)
  if (r.error) return r.error
  await db.$transaction([
    db.block.upsert({
      where: { blockerId_blockedId: { blockerId: r.me.id, blockedId: r.target.id } },
      create: { blockerId: r.me.id, blockedId: r.target.id },
      update: {},
    }),
    db.follow.deleteMany({
      where: { OR: [
        { followerId: r.me.id, followingId: r.target.id },
        { followerId: r.target.id, followingId: r.me.id },
      ] }
    }),
  ])
  return NextResponse.json({ blocked: true })
}

// DELETE /api/blocks?username=x - unblock
export async function DELETE(request: NextRequest) {
  const r = await resolve(request)
  if (r.error) return r.error
  await db.block.deleteMany({ where: { blockerId: r.me.id, blockedId: r.target.id } })
  return NextResponse.json({ blocked: false })
}
