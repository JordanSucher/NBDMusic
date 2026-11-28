import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { getCurrentUser, getBlockedUserIds } from "@/lib/session"

export async function GET() {
  try {
    const blockedIds = await getBlockedUserIds((await getCurrentUser())?.id)
    const tracks = await db.track.findMany({
      where: blockedIds.length > 0 ? { release: { userId: { notIn: blockedIds } } } : undefined,
      include: {
        release: {
          include: {
            user: {
              select: {
                username: true
              }
            }
          }
        },
        _count: {
          select: {
            listens: true
          }
        }
      }
    })

    return NextResponse.json({ tracks })
  } catch (error) {
    console.error("Failed to fetch all tracks:", error)
    return NextResponse.json(
      { error: "Failed to fetch tracks" },
      { status: 500 }
    )
  }
}