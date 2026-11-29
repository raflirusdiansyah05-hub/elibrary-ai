import "server-only"
import { GeminiEmbeddingProvider } from "./gemini-provider"
import { MockEmbeddingProvider } from "./mock-provider"
import type { EmbeddingProvider } from "./types"

export type { EmbeddingProvider } from "./types"

export function getEmbeddingProvider(): EmbeddingProvider {
  if (process.env.EMBEDDING_PROVIDER === "gemini") {
    const key = process.env.GEMINI_API_KEY
    if (!key) {
      throw new Error("GEMINI_API_KEY belum diisi untuk EMBEDDING_PROVIDER=gemini.")
    }
    return new GeminiEmbeddingProvider(
      key,
      process.env.EMBEDDING_MODEL ?? "gemini-embedding-2"
    )
  }

  return new MockEmbeddingProvider()
}
