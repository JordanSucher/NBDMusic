import type { Metadata } from "next"
import Link from "next/link"
import { CONTACT_EMAIL, SITE_NAME } from "@/lib/site"

export const metadata: Metadata = { title: `Delete your account - ${SITE_NAME}` }

// Public page (no login needed) linked from the app stores' data deletion field.
export default function DeleteAccountPage() {
  return (
    <div className="container" style={{ maxWidth: "700px", lineHeight: 1.5 }}>
      <h1>Delete your {SITE_NAME} account</h1>

      <p>You can permanently delete your {SITE_NAME} account and its data yourself, at any time, on the website or in the {SITE_NAME} app:</p>
      <ol>
        <li><Link href="/login">Log in</Link> to {SITE_NAME}.</li>
        <li>Go to your <Link href="/profile">Profile</Link> page.</li>
        <li>Scroll to <strong>Delete account</strong> and tap <strong>Delete my account</strong>.</li>
        <li>Enter your password and tap <strong>Permanently delete account</strong>.</li>
      </ol>
      <p>
        Can&apos;t log in? Email <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> from the email address on your
        account and ask us to delete it. We&apos;ll do it within 30 days.
      </p>

      <h2>What gets deleted</h2>
      <p>Immediately and permanently:</p>
      <ul>
        <li>Your account: email address, username, password, display name, bio and website link</li>
        <li>Everything you uploaded: releases, tracks, audio files, artwork, descriptions, lyrics and tags</li>
        <li>Your playlists, liked songs, follows and blocks</li>
        <li>Your listening history, including the IP address and browser information recorded with your plays</li>
        <li>Any pending password reset codes</li>
      </ul>

      <h2>What is kept</h2>
      <ul>
        <li>
          Reports you made about other content are kept for moderation, but are no longer linked to you.
        </li>
        <li>
          Plays you made while logged out can&apos;t be linked to your account, so they stay as anonymous play counts.
        </li>
        <li>
          Copies may remain in our hosting provider&apos;s backups for a short time before they are overwritten.
        </li>
      </ul>

      <h2 id="some-data">Deleting some data without deleting your account</h2>
      <p>
        You can delete individual releases (from each release&apos;s Edit page), remove songs from Liked Songs and
        playlists, delete playlists, unfollow people, and clear your profile details at any time.
      </p>

      <p>See our <Link href="/privacy">Privacy Policy</Link> for more.</p>
    </div>
  )
}
