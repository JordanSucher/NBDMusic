import type { Metadata } from "next"
import Link from "next/link"
import { CONTACT_EMAIL, LEGAL_LAST_UPDATED, SITE_NAME } from "@/lib/site"

export const metadata: Metadata = { title: `Privacy Policy - ${SITE_NAME}` }

export default function PrivacyPage() {
  return (
    <div className="container" style={{ maxWidth: "700px", lineHeight: 1.5 }}>
      <h1>Privacy Policy</h1>
      <p><em>Last updated {LEGAL_LAST_UPDATED}</em></p>

      <p>
        {SITE_NAME} is a place to share and listen to music. This policy explains what we collect,
        why, and what you can do about it. Questions: <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
      </p>

      <h2>What we collect</h2>
      <ul>
        <li><strong>Account details:</strong> your email address, username and password (stored only as a secure hash), and anything you add to your profile (display name, bio, website).</li>
        <li><strong>What you upload:</strong> audio files, artwork, titles, descriptions, lyrics and tags.</li>
        <li><strong>How you use the site:</strong> songs you like, playlists you make, people you follow, people you block, and reports you send.</li>
        <li><strong>Plays:</strong> when a song is played we record which song, when, and, for logged-in listeners, which account. We also store the IP address and browser information sent with the request, for everyone including visitors who aren&apos;t logged in. We use this to count plays and to stop abuse.</li>
        <li><strong>Password resets:</strong> a one-time reset code linked to your email, which expires after an hour.</li>
      </ul>
      <p>
        We use a login cookie to keep you signed in. We don&apos;t use advertising or third-party analytics,
        and we don&apos;t sell your information.
      </p>

      <h2>What&apos;s public</h2>
      <p>
        Your username, profile details, releases and their play counts are visible to anyone. Your email
        address and password are never shown to others. Playlists are private unless you share their link.
      </p>

      <h2>Who processes it for us</h2>
      <ul>
        <li><strong>Vercel</strong> hosts the site and stores uploaded audio and artwork.</li>
        <li><strong>Neon</strong> hosts our database.</li>
        <li><strong>Resend</strong> sends emails such as password resets.</li>
        <li>When you publish a release, its title, your username and a link to it are posted to our release-announcements group chat.</li>
      </ul>

      <h2>Your choices</h2>
      <ul>
        <li>You can edit your profile and delete any of your releases at any time.</li>
        <li>
          If you&apos;ve released music, we send a weekly email about plays, likes and new followers in weeks
          where something happened. Turn it off with the link in any of those emails or on your profile page.
        </li>
        <li>
          You can <strong>delete your account</strong> from your <Link href="/profile">profile page</Link>.
          This permanently deletes your account, releases, tracks, playlists, likes, follows and listening history. See <Link href="/delete-account">how to delete your account</Link>.
        </li>
        <li>For any other request about your data, email <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.</li>
      </ul>

      <h2>Children</h2>
      <p>{SITE_NAME} isn&apos;t intended for children under 13, and we don&apos;t knowingly collect their information.</p>

      <h2>Changes</h2>
      <p>If we change this policy we&apos;ll update the date at the top of this page.</p>
    </div>
  )
}
