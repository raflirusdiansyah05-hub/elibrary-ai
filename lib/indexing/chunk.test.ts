import { describe, expect, it } from "vitest"
import {
  MAX_CHUNKS_PER_BOOK,
  buildMetadataChunk,
  prepareBookChunks,
  sampleChunksEvenly,
  splitContentIntoChunks,
} from "@/lib/indexing/chunk"

const SAMPLE_META = {
  title: "Struktur Data dan Algoritma",
  author: "Budi Santoso",
  categoryName: "Algoritma & Struktur Data",
  synopsis:
    "Buku pengantar tentang array, linked list, stack, queue, tree, dan graf untuk mahasiswa informatika.",
}

describe("buildMetadataChunk", () => {
  it("menyertakan judul, penulis, kategori, dan sinopsis pada chunk 0", () => {
    const chunk0 = buildMetadataChunk(SAMPLE_META)
    expect(chunk0).toContain("Struktur Data dan Algoritma")
    expect(chunk0).toContain("Budi Santoso")
    expect(chunk0).toContain("Algoritma & Struktur Data")
    expect(chunk0).toContain("linked list")
  })
})

describe("prepareBookChunks", () => {
  it("mengembalikan hanya chunk 0 dan isLimited=true jika teks kosong atau < 500 karakter", () => {
    const emptyResult = prepareBookChunks(SAMPLE_META, "")
    expect(emptyResult.isLimited).toBe(true)
    expect(emptyResult.chunks).toHaveLength(1)

    const shortResult = prepareBookChunks(SAMPLE_META, "Teks singkat saja.")
    expect(shortResult.isLimited).toBe(true)
    expect(shortResult.chunks).toHaveLength(1)
  })

  it("membatasi total chunk maksimal MAX_CHUNKS_PER_BOOK (40) dengan sampling merata", () => {
    // Buat teks panjang > 120.000 karakter agar menghasilkan > 60 chunk isi
    const paragraph =
      "Algoritma pencarian biner bekerja pada larik terurut dengan membagi ruang pencarian menjadi dua bagian secara berulang hingga elemen ditemukan atau rentang kosong.\n\n"
    const hugeText = Array.from({ length: 900 }, (_, i) => `[${i}] ${paragraph}`).join("")

    const rawChunks = splitContentIntoChunks(hugeText)
    expect(rawChunks.length).toBeGreaterThan(MAX_CHUNKS_PER_BOOK)

    const result = prepareBookChunks(SAMPLE_META, hugeText)
    expect(result.isLimited).toBe(false)
    expect(result.chunks).toHaveLength(MAX_CHUNKS_PER_BOOK)
    expect(result.chunks[0]).toContain(SAMPLE_META.title)
    // Pastikan sampel mencakup awal dan akhir buku
    expect(result.chunks[1]).toContain("[0]")
    expect(result.chunks[MAX_CHUNKS_PER_BOOK - 1]).toContain("[8")
  })

  it("sampleChunksEvenly mempertahankan urutan dan jumlah tepat", () => {
    const items = Array.from({ length: 100 }, (_, i) => `chunk-${i}`)
    const sampled = sampleChunksEvenly(items, 39)
    expect(sampled).toHaveLength(39)
    expect(sampled[0]).toBe("chunk-0")
    expect(sampled[sampled.length - 1]).toBe("chunk-99")
  })
})
