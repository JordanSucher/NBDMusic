import { handleSchedule } from "@vercel/schedules"
import { runWeeklyDigest } from "@/lib/digest"

// Private: only Vercel's scheduler can call this (see "schedules" in vercel.json).
export const POST = handleSchedule(async (metadata) => {
  console.log(`${metadata.name} run ${metadata.executionId} for ${metadata.scheduledAt.toISOString()}`)
  await runWeeklyDigest()
})
