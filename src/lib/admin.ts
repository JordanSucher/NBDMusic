import { getServerSession, type Session } from "next-auth"
import { NextResponse } from "next/server"
import { authOptions } from "./auth"

/**
 * Admins are configured via the ADMIN_EMAILS env var (comma-separated).
 * If it is unset, nobody is an admin.
 */
export function isAdminEmail(email: string | null | undefined): boolean {
  if (!email) return false
  const admins = (process.env.ADMIN_EMAILS || "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean)
  return admins.includes(email.trim().toLowerCase())
}

type AdminCheck =
  | { session: Session; error: null }
  | { session: null; error: NextResponse }

/** Use at the top of admin API routes: `const { error } = await requireAdmin(); if (error) return error` */
export async function requireAdmin(): Promise<AdminCheck> {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    return {
      session: null,
      error: NextResponse.json({ error: "You must be logged in" }, { status: 401 }),
    }
  }
  if (!isAdminEmail(session.user.email)) {
    return {
      session: null,
      error: NextResponse.json({ error: "Admin access required" }, { status: 403 }),
    }
  }
  return { session, error: null }
}
