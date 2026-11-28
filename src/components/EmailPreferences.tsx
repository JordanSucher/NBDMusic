"use client"

import { useEffect, useState } from "react"

/** Profile-page toggle for the weekly "your week on nbd" email. */
export default function EmailPreferences() {
  const [enabled, setEnabled] = useState<boolean | null>(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    fetch("/api/user/profile")
      .then(r => (r.ok ? r.json() : null))
      .then(d => { if (d?.user) setEnabled(d.user.weeklyDigest !== false) })
      .catch(() => {})
  }, [])

  const toggle = async (value: boolean) => {
    setSaving(true); setError(""); setEnabled(value)
    try {
      const res = await fetch("/api/user/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ weeklyDigest: value }),
      })
      if (!res.ok) throw new Error()
    } catch {
      setEnabled(!value); setError("Couldn't save. Try again.")
    } finally {
      setSaving(false)
    }
  }

  if (enabled === null) return null

  return (
    <div style={{ marginTop: "30px", padding: "15px", border: "1px solid #ccc", backgroundColor: "#fff" }}>
      <h3 style={{ margin: "0 0 8px 0", fontSize: "14px" }}>Email</h3>
      <label style={{ display: "flex", gap: "8px", alignItems: "flex-start", cursor: "pointer", fontSize: "13px" }}>
        <input
          type="checkbox"
          id="weekly-digest"
          checked={enabled}
          disabled={saving}
          onChange={e => toggle(e.target.checked)}
        />
        <span>
          Weekly email about my music: plays, likes and new followers. Only sent in weeks something happened.
        </span>
      </label>
      {error && <p style={{ color: "#cc0000", fontSize: "13px" }}>{error}</p>}
    </div>
  )
}
