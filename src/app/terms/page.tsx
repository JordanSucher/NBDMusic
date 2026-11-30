import type { Metadata } from "next"
import Link from "next/link"
import { CONTACT_EMAIL, LEGAL_LAST_UPDATED, SITE_NAME } from "@/lib/site"

export const metadata: Metadata = { title: `Terms of Use - ${SITE_NAME}` }

export default function TermsPage() {
  return (
    <div className="container" style={{ maxWidth: "700px", lineHeight: 1.5 }}>
      <h1>Terms of Use</h1>
      <p><em>Last updated {LEGAL_LAST_UPDATED}</em></p>

      <p>
        By creating an account or using {SITE_NAME}, you agree to these terms and our{" "}
        <Link href="/privacy">Privacy Policy</Link>.
      </p>

      <h2>Your account</h2>
      <p>
        You must be at least 13 to use {SITE_NAME}. Keep your password safe; you&apos;re responsible for
        what happens on your account. You can delete your account at any time from your profile page.
      </p>

      <h2>Your music</h2>
      <p>
        You keep ownership of everything you upload. By uploading, you give us permission to store, stream,
        display and share it on {SITE_NAME} (including in our apps) so others can listen. This permission
        ends when you delete it, apart from copies kept briefly in backups.
      </p>
      <p>Only upload music, artwork and text that you made or have the rights to share.</p>

      <h2>No objectionable content or abusive behaviour</h2>
      <p>
        We have <strong>zero tolerance</strong> for objectionable content and abusive users. Don&apos;t post or do anything that:
      </p>
      <ul>
        <li>harasses, bullies, threatens or encourages violence against anyone;</li>
        <li>attacks people based on race, ethnicity, religion, gender, sexual orientation, disability or similar traits;</li>
        <li>contains nudity or sexually explicit material (including in artwork), or sexualises minors in any way;</li>
        <li>shows graphic violence or gore (including in artwork);</li>
        <li>is spam, a scam, or impersonates someone else;</li>
        <li>infringes someone else&apos;s copyright or other rights;</li>
        <li>is illegal.</li>
      </ul>

      <h2>Reporting and blocking</h2>
      <p>
        Use the <strong>Report</strong> link on any release or profile to flag content that breaks these terms.
        We review reports promptly, normally within 24 hours, and remove content that breaks the rules.
        We may also suspend or delete the accounts responsible. You can <strong>Block</strong> any user from
        their profile page to stop seeing their releases.
      </p>
      <p>
        Copyright owners can also send takedown requests to <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
      </p>

      <h2>Ending things</h2>
      <p>
        We may remove content or close accounts that break these terms. You can stop using {SITE_NAME} and
        delete your account whenever you like.
      </p>

      <h2>No guarantees</h2>
      <p>
        {SITE_NAME} is provided as-is. We do our best to keep it running and your uploads safe, but we
        can&apos;t promise it will always be available or error-free. Keep your own copies of your music.
      </p>

      <h2>Changes</h2>
      <p>
        We may update these terms. If we do, we&apos;ll change the date at the top; continuing to use
        {" "}{SITE_NAME} means you accept the updated terms.
      </p>

      <p>Questions: <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.</p>
    </div>
  )
}
