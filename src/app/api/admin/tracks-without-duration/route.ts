import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { requireAdmin } from "@/lib/admin"

export async function GET() {
  try {
    // Check authentication
    const { error: authError } = await requireAdmin()
    if (authError) return authError

    // Get all tracks without duration data
    const tracks = await db.track.findMany({
      where: {
        OR: [
          { duration: null },
          { duration: 0 }
        ]
      },
      select: {
        id: true,
        title: true,
        fileUrl: true,
        duration: true
      },
      orderBy: {
        id: 'asc'
      }
    })

    return NextResponse.json({
      tracks,
      count: tracks.length
    })

  } catch (error) {
    console.error("Error fetching tracks without duration:", error)
    return NextResponse.json(
      { error: "Failed to fetch tracks" },
      { status: 500 }
    )
  }
}