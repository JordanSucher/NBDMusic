import type { Metadata } from "next"
import Link from "next/link"
import { verifyUnsubscribeToken } from "@/lib/digest"
import { SITE_NAME } from "@/lib/site"

export const metadata: Metadata = { title: `Unsubscribe - ${SITE_NAME}` }

// Unsubscribing takes a button press (a POST), not just opening the link,
// so mail scanners that pre-open links can't unsubscribe people by accident.
export default async function UnsubscribePage({
  searchParams,
}: {
  searchParams: Promise<{ u?: string; t?: string; done?: string }>
}) {
  const { u = "", t = "", done } = await searchParams

  if (done) {
    return (
      <div className="container">
        <h1>Unsubscribed</h1>
        <p>You won&apos;t get weekly emails from {SITE_NAME} any more.</p>
        <p>Changed your mind? You can turn them back on from your <Link href="/profile">profile page</Link>.</p>
      </div>
    )
  }

  if (!u || !t || !verifyUnsubscribeToken(u, t)) {
    return (
      <div className="container">
        <h1>Unsubscribe</h1>
        <p>This unsubscribe link isn&apos;t valid. You can turn weekly emails off from your <Link href="/profile">profile page</Link>.</p>
      </div>
    )
  }

  return (
    <div className="container">
      <h1>Unsubscribe</h1>
      <p>Stop getting the weekly email about plays, likes and followers on your music?</p>
      <form method="post" action={`/api/email/unsubscribe?u=${encodeURIComponent(u)}&t=${encodeURIComponent(t)}`}>
        <button type="submit">Unsubscribe from weekly emails</button>
      </form>
    </div>
  )
}
