import "server-only"
import { GoogleGenAI } from "@google/genai"
import type { EmbeddingProvider } from "./types"

const DIMENSIONS = 1536
export const EMBED_BATCH_SIZE = 20
const MAX_RETRIES = 3

function isRateLimitError(err: unknown): boolean {
  if (!err || typeof err !== "object") return false
  const record = err as Record<string, unknown>
  if (record.status === 429) return true
  const msg = String(record.message ?? "")
  return msg.includes("429") || msg.toLowerCase().includes("rate limit")
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

/**
 * Provider embedding menggunakan Gemini API (model gemini-embedding-2, 1536 dimensi).
 * Mengirim dokumen per batch maksimal 20 dengan retry hingga 3x saat HTTP 429.
 */
export class GeminiEmbeddingProvider implements EmbeddingProvider {
  readonly searchThreshold = 0.5
  private ai: GoogleGenAI

  constructor(
    apiKey: string,
    readonly model: string
  ) {
    this.ai = new GoogleGenAI({ apiKey })
  }

  async embedQuery(query: string): Promise<number[]> {
    const [vector] = await this.embedBatchWithRetry([
      `task: search result | query: ${query}`,
    ])
    return vector
  }

  async embedDocuments(title: string, chunks: string[]): Promise<number[][]> {
    const formatted = chunks.map((text) => `title: ${title} | text: ${text}`)
    const results: number[][] = []

    for (let i = 0; i < formatted.length; i += EMBED_BATCH_SIZE) {
      const batch = formatted.slice(i, i + EMBED_BATCH_SIZE)
      const batchVectors = await this.embedBatchWithRetry(batch)
      results.push(...batchVectors)
    }

    return results
  }

  private async embedBatchWithRetry(texts: string[]): Promise<number[][]> {
    let lastError: unknown

    for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
      try {
        return await this.embed(texts)
      } catch (err) {
        lastError = err
        if (!isRateLimitError(err) || attempt === MAX_RETRIES) {
          throw err
        }
        const delayMs = 1000 * Math.pow(2, attempt)
        await sleep(delayMs)
      }
    }

    throw lastError
  }

  private async embed(texts: string[]): Promise<number[][]> {
    const response = await this.ai.models.embedContent({
      model: this.model,
      contents: texts.map((text) => ({ parts: [{ text }] })),
      config: { outputDimensionality: DIMENSIONS },
    })

    const vectors = (response.embeddings ?? []).map((e) => e.values ?? [])
    if (
      vectors.length !== texts.length ||
      vectors.some((v) => v.length !== DIMENSIONS)
    ) {
      throw new Error("Respons embedding Gemini tidak sesuai dimensi yang diharapkan.")
    }
    return vectors
  }
}
