import { describe, expect, it } from "vitest"
import { MockEmbeddingProvider } from "@/lib/ai/mock-provider"

function l2Norm(vec: number[]): number {
  return Math.sqrt(vec.reduce((acc, v) => acc + v * v, 0))
}

describe("MockEmbeddingProvider", () => {
  it("memiliki model mock-v1 dan searchThreshold 0.1", () => {
    const provider = new MockEmbeddingProvider()
    expect(provider.model).toBe("mock-v1")
    expect(provider.searchThreshold).toBe(0.1)
  })

  it("menghasilkan vektor 1536 dimensi yang deterministik dan ternormalisasi", async () => {
    const provider = new MockEmbeddingProvider()
    const v1 = await provider.embedQuery("algoritma struktur data")
    const v2 = await provider.embedQuery("algoritma struktur data")

    expect(v1).toHaveLength(1536)
    expect(v1).toEqual(v2)
    expect(l2Norm(v1)).toBeCloseTo(1, 5)
  })

  it("embedDocuments menghasilkan satu vektor 1536 dimensi per chunk", async () => {
    const provider = new MockEmbeddingProvider()
    const vectors = await provider.embedDocuments("Basis Data", [
      "Normalisasi tabel relasional",
      "Indeks B-Tree pada PostgreSQL",
    ])

    expect(vectors).toHaveLength(2)
    expect(vectors[0]).toHaveLength(1536)
    expect(vectors[1]).toHaveLength(1536)
    expect(vectors[0]).not.toEqual(vectors[1])
  })
})
