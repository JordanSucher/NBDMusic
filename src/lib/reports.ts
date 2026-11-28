export const REPORT_REASONS = ["spam", "harassment", "hate", "sexual", "violence", "copyright", "other"] as const
export type ReportReason = typeof REPORT_REASONS[number]

export const REPORT_REASON_LABELS: Record<ReportReason, string> = {
  spam: "Spam or misleading",
  harassment: "Harassment or bullying",
  hate: "Hate speech",
  sexual: "Sexual content",
  violence: "Violence or threats",
  copyright: "Copyright infringement",
  other: "Something else",
}
