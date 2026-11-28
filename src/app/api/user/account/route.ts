import { NextRequest, NextResponse, after } from "next/server"
import bcrypt from "bcryptjs"
import { db } from "@/lib/db"
import { getCurrentUser } from "@/lib/session"
import { deleteUserAndContent } from "@/lib/moderation"

// DELETE - permanently delete the logged-in user's account and all their content.
// Required by the App Store and Google Play. Asks for the password again.
export async function DELETE(request: NextRequest) {
  try {
    const current = await getCurrentUser()
    if (!current) {
      return NextResponse.json({ error: "You must be logged in" }, { status: 401 })
    }

    const { password } = await request.json().catch(() => ({}))
    const user = await db.user.findUnique({ where: { id: current.id }, select: { password: true } })
    if (!password || !user?.password || !(await bcrypt.compare(password, user.password))) {
      return NextResponse.json({ error: "Incorrect password" }, { status: 403 })
    }

    const cleanupFiles = await deleteUserAndContent(current.id)
    if (cleanupFiles) after(cleanupFiles)

    return NextResponse.json({ message: "Account deleted" })
  } catch (error) {
    console.error("Error deleting account:", error)
    return NextResponse.json({ error: "Failed to delete account" }, { status: 500 })
  }
}
