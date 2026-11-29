import autocannon from "autocannon"

const targetUrl = process.env.TARGET_URL ?? "http://localhost:3000"
const sessionCookie = process.env.TEST_COOKIE ?? ""
const connections = Number(process.env.LOAD_CONNECTIONS ?? 50)
const duration = Number(process.env.LOAD_DURATION ?? 10)

async function runSuite() {
  console.log(`Menjalankan uji beban autocannon: ${connections} koneksi bersamaan selama ${duration}s ke ${targetUrl}`)

  const headers: Record<string, string> = {
    "content-type": "application/json",
  }
  if (sessionCookie) {
    headers.cookie = sessionCookie
  }

  const result = await autocannon({
    url: `${targetUrl}/api/v1/ai/semantic-search`,
    method: "POST",
    connections,
    duration,
    headers,
    body: JSON.stringify({ query: "buku tentang algoritma dasar" }),
  })

  console.log("\n=== Ringkasan Uji Beban ===")
  console.log(`Target: ${result.url}`)
  console.log(`Connections: ${connections}, Duration: ${duration}s`)
  console.log(`Total Requests: ${result.requests.total} (${result.requests.average} req/s)`)
  console.log(`Latency Mean: ${result.latency.mean} ms | P95: ${result.latency.p97_5} ms | Max: ${result.latency.max} ms`)
  console.log(`Errors: ${result.errors} | Timeouts: ${result.timeouts} | Non-2xx: ${result.non2xx}`)
  console.log(`Status Codes:`, result.statusCodeStats)
}

runSuite().catch((err) => {
  console.error("LOAD TEST ERROR:", err)
  process.exit(1)
})
