import { getServerSession } from "next-auth"
import { authOptions } from "./auth"
import { db } from "./db"

/** The logged-in user's id, username and email, or null. */
export async function getCurrentUser() {
  const session = await getServerSession(authOptions)
  if (!session?.user?.email) return null
  return db.user.findUnique({
    where: { email: session.user.email },
    select: { id: true, username: true, email: true },
  })
}

/** Ids of users the given user has blocked (their content is hidden from them). */
export async function getBlockedUserIds(userId: string | undefined | null): Promise<string[]> {
  if (!userId) return []
  const blocks = await db.block.findMany({ where: { blockerId: userId }, select: { blockedId: true } })
  return blocks.map(b => b.blockedId)
}
