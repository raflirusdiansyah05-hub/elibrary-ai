declare module "autocannon" {
  interface AutocannonOptions {
    url: string
    method?: string
    connections?: number
    duration?: number
    headers?: Record<string, string>
    body?: string
  }

  interface AutocannonResult {
    url: string
    requests: { total: number; average: number }
    latency: { mean: number; p97_5: number; max: number }
    errors: number
    timeouts: number
    non2xx: number
    statusCodeStats: Record<string, { count: number }>
  }

  export default function autocannon(
    opts: AutocannonOptions
  ): Promise<AutocannonResult>
}
