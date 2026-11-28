/**
 * Split a comma-separated tag string into unique, trimmed names.
 * Duplicates (ignoring case) are dropped: each release can only have a tag
 * once, so a repeated tag like "lofi, lofi" used to crash the request.
 */
export function parseTagNames(tags: string): string[] {
  const seen = new Set<string>()
  const result: string[] = []
  for (const raw of tags.split(",")) {
    const name = raw.trim()
    const key = name.toLowerCase()
    if (name && !seen.has(key)) {
      seen.add(key)
      result.push(name)
    }
  }
  return result
}
