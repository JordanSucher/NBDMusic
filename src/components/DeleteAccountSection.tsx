"use client"

import { useState } from "react"
import { signOut } from "next-auth/react"

/** "Delete account" danger zone. Required by the App Store and Google Play. */
export default function DeleteAccountSection() {
  const [open, setOpen] = useState(false)
  const [password, setPassword] = useState("")
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")

  const deleteAccount = async () => {
    setBusy(true); setError("")
    try {
      const res = await fetch("/api/user/account", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      })
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || "Failed to delete account")
      await signOut({ callbackUrl: "/?accountDeleted=1" })
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to delete account")
      setBusy(false)
    }
  }

  return (
    <div style={{ marginTop: "40px", padding: "15px", border: "2px solid #ff6666", backgroundColor: "#fff5f5" }}>
      <h3 style={{ margin: "0 0 8px 0", fontSize: "14px" }}>Delete account</h3>
      {!open ? (
        <>
          <p style={{ margin: "0 0 10px 0", fontSize: "13px" }}>
            Permanently delete your account, releases, tracks, playlists, likes and listening history.
          </p>
          <button type="button" onClick={() => setOpen(true)} style={{ color: "#cc0000" }}>
            Delete my account
          </button>
        </>
      ) : (
        <form onSubmit={e => { e.preventDefault(); deleteAccount() }}>
          <p style={{ margin: "0 0 10px 0", fontSize: "13px" }}>
            <strong>This can&apos;t be undone.</strong> Everything you&apos;ve uploaded will be deleted.
            Enter your password to confirm.
          </p>
          <input
            type="password"
            id="delete-account-password"
            autoComplete="current-password"
            placeholder="Password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
          />
          {error && <p style={{ color: "#cc0000", fontSize: "13px" }}>{error}</p>}
          <div style={{ marginTop: "10px", display: "flex", gap: "10px" }}>
            <button type="submit" disabled={busy || !password} style={{ color: "#cc0000" }}>
              {busy ? "Deleting..." : "Permanently delete account"}
            </button>
            <button type="button" onClick={() => { setOpen(false); setPassword(""); setError("") }} disabled={busy}>
              Cancel
            </button>
          </div>
        </form>
      )}
    </div>
  )
}
