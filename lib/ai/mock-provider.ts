import type { EmbeddingProvider } from "./types"

const DIMENSIONS = 1536

/**
 * Menghasilkan hash FNV-1a 32-bit deterministik untuk sebuah token kata.
 */
function hashToken(token: string): number {
  let hash = 2166136261
  for (let i = 0; i < token.length; i++) {
    hash ^= token.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  return hash >>> 0
}

/**
 * Membangun vektor 1536 dimensi deterministik dari kata-kata teks,
 * lalu menormalisasi (L2 norm = 1) agar cosine similarity bekerja konsisten.
 */
export function buildMockVector(text: string): number[] {
  const vector = new Array<number>(DIMENSIONS).fill(0)
  const tokens = text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length > 0)

  if (tokens.length === 0) {
    vector[0] = 1
    return vector
  }

  for (const token of tokens) {
    const h1 = hashToken(token)
    const h2 = hashToken(`${token}#2`)
    vector[h1 % DIMENSIONS] += 1
    vector[h2 % DIMENSIONS] += 0.5
  }

  let sumSquares = 0
  for (let i = 0; i < DIMENSIONS; i++) {
    sumSquares += vector[i] * vector[i]
  }
  const norm = Math.sqrt(sumSquares) || 1
  for (let i = 0; i < DIMENSIONS; i++) {
    vector[i] = vector[i] / norm
  }

  return vector
}

/**
 * Provider embedding tiruan untuk development lokal dan pengujian alur tanpa kuota API.
 * Mutu pencariannya berbasis hash kata, bukan pemahaman semantik.
 */
export class MockEmbeddingProvider implements EmbeddingProvider {
  readonly model = "mock-v1"
  readonly searchThreshold = 0.1

  async embedQuery(query: string): Promise<number[]> {
    return buildMockVector(query)
  }

  async embedDocuments(title: string, chunks: string[]): Promise<number[][]> {
    return chunks.map((text) => buildMockVector(`${title} ${text}`))
  }
}
