const WINDOW_MS = 60_000
const MAX_REQUESTS_PER_WINDOW = 20

// Rate limiter in-memory per instance (cukup untuk MVP sesuai techstack.md Bagian 4.7)
const requestBuckets = new Map<string, number[]>()

export function checkSearchRateLimit(
  userId: string,
  now = Date.now()
): { allowed: true } | { allowed: false; retryAfterSeconds: number } {
  if (process.env.DISABLE_SEARCH_RATE_LIMIT === "true") {
    return { allowed: true }
  }

  const timestamps = (requestBuckets.get(userId) ?? []).filter(
    (ts) => now - ts < WINDOW_MS
  )

  if (timestamps.length >= MAX_REQUESTS_PER_WINDOW) {
    const oldest = timestamps[0] ?? now
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((WINDOW_MS - (now - oldest)) / 1000)
    )
    requestBuckets.set(userId, timestamps)
    return { allowed: false, retryAfterSeconds }
  }

  timestamps.push(now)
  requestBuckets.set(userId, timestamps)
  return { allowed: true }
}
