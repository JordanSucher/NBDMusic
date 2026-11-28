"use client"

import { useCallback, useEffect, useState } from "react"
import Link from "next/link"
import { REPORT_REASON_LABELS, type ReportReason } from "@/lib/reports"

interface AdminReport {
  id: string
  targetType: "release" | "user"
  reason: ReportReason
  details: string | null
  status: string
  createdAt: string
  reporter: string | null
  target: { exists: boolean; label: string; url: string | null }
}

export default function AdminReportsPage() {
  const [status, setStatus] = useState("open")
  const [reports, setReports] = useState<AdminReport[]>([])
  const [loading, setLoading] = useState(true)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [error, setError] = useState("")

  const load = useCallback(async () => {
    setLoading(true); setError("")
    try {
      const res = await fetch(`/api/admin/reports?status=${status}`)
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || "Failed to load reports")
      setReports((await res.json()).reports)
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load reports")
    } finally {
      setLoading(false)
    }
  }, [status])

  useEffect(() => { load() }, [load])

  const act = async (report: AdminReport, action: "dismiss" | "remove") => {
    if (action === "remove") {
      const what = report.targetType === "user"
        ? `the account "${report.target.label}" and everything they've uploaded`
        : `the release "${report.target.label}"`
      if (!confirm(`Permanently delete ${what}? This can't be undone.`)) return
    }
    setBusyId(report.id)
    try {
      const res = await fetch(`/api/admin/reports/${report.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      })
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || "Action failed")
      await load()
    } catch (e) {
      setError(e instanceof Error ? e.message : "Action failed")
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="container">
      <h1>Reports</h1>
      <p style={{ fontSize: "13px", color: "#666" }}>
        App store rules expect reported content to be reviewed within 24 hours.
      </p>
      <label>
        Show:{" "}
        <select value={status} onChange={e => setStatus(e.target.value)}>
          <option value="open">Open</option>
          <option value="dismissed">Dismissed</option>
          <option value="removed">Removed</option>
          <option value="all">All</option>
        </select>
      </label>

      {error && <p style={{ color: "#cc0000" }}>{error}</p>}
      {loading ? <p>Loading...</p> : reports.length === 0 ? (
        <p>No {status === "all" ? "" : status} reports.</p>
      ) : (
        <div style={{ marginTop: "15px" }}>
          {reports.map(r => (
            <div key={r.id} data-report-id={r.id} style={{ border: "1px solid #ccc", padding: "12px", marginBottom: "10px", background: "#fff" }}>
              <div style={{ fontSize: "12px", color: "#666" }}>
                {new Date(r.createdAt).toLocaleString()} · reported by {r.reporter ?? "(deleted user)"} · {r.status}
              </div>
              <div style={{ margin: "6px 0" }}>
                <strong>{REPORT_REASON_LABELS[r.reason] ?? r.reason}</strong> — {r.targetType}:{" "}
                {r.target.url ? <Link href={r.target.url}>{r.target.label}</Link> : r.target.label}
              </div>
              {r.details && <p style={{ margin: "6px 0", whiteSpace: "pre-wrap" }}>{r.details}</p>}
              {r.status === "open" && (
                <div style={{ display: "flex", gap: "10px", marginTop: "8px" }}>
                  <button type="button" onClick={() => act(r, "dismiss")} disabled={busyId === r.id}>Dismiss</button>
                  {r.target.exists && (
                    <button type="button" onClick={() => act(r, "remove")} disabled={busyId === r.id} style={{ color: "#cc0000" }}>
                      {r.targetType === "user" ? "Delete account" : "Delete release"}
                    </button>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
