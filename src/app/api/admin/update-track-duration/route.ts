import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth/next"
import { db } from "@/lib/db"
import { authOptions } from "@/lib/auth"
import { isAdminEmail } from "@/lib/admin"

export async function POST(request: NextRequest) {
  try {
    // Check authentication
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json(
        { error: "You must be logged in" },
        { status: 401 }
      )
    }

    const { trackId, duration } = await request.json()

    if (!trackId || typeof duration !== 'number' || duration <= 0) {
      return NextResponse.json(
        { error: "Invalid trackId or duration" },
        { status: 400 }
      )
    }

    // Admins may overwrite any duration. Everyone else (the player's automatic
    // backfill) may only fill in a duration that is currently missing.
    const isAdmin = isAdminEmail(session.user.email)
    const result = await db.track.updateMany({
      where: isAdmin
        ? { id: trackId }
        : { id: trackId, OR: [{ duration: null }, { duration: 0 }] },
      data: { duration: Math.floor(duration) }
    })

    if (result.count === 0) {
      return NextResponse.json(
        { error: isAdmin ? "Track not found" : "Track not found or already has a duration" },
        { status: isAdmin ? 404 : 409 }
      )
    }

    const updatedTrack = await db.track.findUnique({
      where: { id: trackId },
      select: { id: true, title: true, duration: true }
    })

    return NextResponse.json({
      message: "Track duration updated successfully",
      track: updatedTrack
    })

  } catch (error) {
    console.error("Error updating track duration:", error)
    return NextResponse.json(
      { error: "Failed to update track duration" },
      { status: 500 }
    )
  }
}