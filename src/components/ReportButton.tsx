"use client"

import { useState } from "react"
import { useSession } from "next-auth/react"
import Link from "next/link"
import { REPORT_REASONS, REPORT_REASON_LABELS, type ReportReason } from "@/lib/reports"

interface ReportButtonProps {
  targetType: "release" | "user"
  targetId: string
  label?: string // what's being reported, shown in the dialog
}

/** Small "Report" link that opens a dialog to report a release or user. */
export default function ReportButton({ targetType, targetId, label }: ReportButtonProps) {
  const { data: session } = useSession()
  const [open, setOpen] = useState(false)
  const [reason, setReason] = useState<ReportReason | "">("")
  const [details, setDetails] = useState("")
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle")
  const [error, setError] = useState("")

  const close = () => {
    setOpen(false); setReason(""); setDetails(""); setStatus("idle"); setError("")
  }

  const submit = async () => {
    if (!reason) return
    setStatus("sending"); setError("")
    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetType, targetId, reason, details }),
      })
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || "Failed to send report")
      setStatus("sent")
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to send report"); setStatus("error")
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        style={{
          background: "none", border: "none", padding: 0, cursor: "pointer",
          color: "#999", fontSize: "12px", textDecoration: "underline",
          fontFamily: "Courier New, monospace",
        }}
      >
        Report
      </button>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Report"
          onClick={close}
          style={{
            position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)", zIndex: 1000,
            display: "flex", alignItems: "center", justifyContent: "center", padding: "20px",
          }}
        >
          <div
            onClick={e => e.stopPropagation()}
            style={{
              background: "#fff", border: "2px solid #000", padding: "20px", maxWidth: "420px",
              width: "100%", fontFamily: "Courier New, monospace", fontSize: "14px", textAlign: "left",
            }}
          >
            <h3 style={{ margin: "0 0 10px 0" }}>Report {targetType === "user" ? "user" : "release"}</h3>
            {label && <p style={{ margin: "0 0 15px 0", color: "#666" }}>{label}</p>}

            {!session?.user ? (
              <p><Link href="/login">Log in</Link> to report content.</p>
            ) : status === "sent" ? (
              <p>Thanks. We&apos;ll review this report and remove anything that breaks the <Link href="/terms">terms</Link>.</p>
            ) : (
              <>
                {REPORT_REASONS.map(r => (
                  <label key={r} style={{ display: "block", marginBottom: "6px", cursor: "pointer" }}>
                    <input
                      type="radio" name="report-reason" value={r}
                      checked={reason === r} onChange={() => setReason(r)}
                      style={{ marginRight: "8px" }}
                    />
                    {REPORT_REASON_LABELS[r]}
                  </label>
                ))}
                <textarea
                  placeholder="Anything else we should know? (optional)"
                  value={details}
                  onChange={e => setDetails(e.target.value)}
                  maxLength={2000}
                  rows={3}
                  style={{ width: "100%", marginTop: "10px", fontFamily: "inherit", boxSizing: "border-box" }}
                />
                {error && <p style={{ color: "#cc0000" }}>{error}</p>}
              </>
            )}

            <div style={{ marginTop: "15px", display: "flex", gap: "10px", justifyContent: "flex-end" }}>
              <button type="button" onClick={close}>{status === "sent" || !session?.user ? "Close" : "Cancel"}</button>
              {session?.user && status !== "sent" && (
                <button type="button" onClick={submit} disabled={!reason || status === "sending"}>
                  {status === "sending" ? "Sending..." : "Send report"}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  )
}
