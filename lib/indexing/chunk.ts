export const MAX_CHUNKS_PER_BOOK = 40
export const CHUNK_SIZE = 2000
export const CHUNK_OVERLAP = 200
export const MIN_READABLE_TEXT_LENGTH = 500

export interface BookMetadataForChunk {
  title: string
  author: string
  categoryName: string
  synopsis: string
}

export interface PreparedBookChunks {
  /** Index 0 selalu metadata; index 1..N adalah isi buku (maks. total 40). */
  chunks: string[]
  /** True jika teks hasil ekstraksi < 500 karakter (status 'terbatas'). */
  isLimited: boolean
}

/**
 * Chunk 0: Judul, Penulis, Kategori, Sinopsis. Selalu dibuat untuk pencarian metadata & rekomendasi.
 */
export function buildMetadataChunk(meta: BookMetadataForChunk): string {
  return [
    `Judul: ${meta.title.trim()}`,
    `Penulis: ${meta.author.trim()}`,
    `Kategori: ${meta.categoryName.trim()}`,
    `Sinopsis: ${meta.synopsis.trim()}`,
  ].join("\n")
}

/**
 * Mencari titik potong alami (batas paragraf atau akhir kalimat) di dekat targetEnd.
 */
function findNaturalBreak(text: string, start: number, targetEnd: number): number {
  const minPos = start + Math.floor((targetEnd - start) * 0.5)
  const slice = text.slice(start, targetEnd)

  const paragraphBreak = slice.lastIndexOf("\n\n")
  if (paragraphBreak !== -1 && start + paragraphBreak >= minPos) {
    return start + paragraphBreak + 2
  }

  const newlineBreak = slice.lastIndexOf("\n")
  if (newlineBreak !== -1 && start + newlineBreak >= minPos) {
    return start + newlineBreak + 1
  }

  for (const sep of [". ", "? ", "! "]) {
    const idx = slice.lastIndexOf(sep)
    if (idx !== -1 && start + idx + 1 >= minPos) {
      return start + idx + sep.length
    }
  }

  const spaceBreak = slice.lastIndexOf(" ")
  if (spaceBreak !== -1 && start + spaceBreak >= minPos) {
    return start + spaceBreak + 1
  }

  return targetEnd
}

/**
 * Memotong teks isi buku menjadi potongan ~2.000 karakter dengan tumpang tindih 200 karakter.
 */
export function splitContentIntoChunks(
  rawText: string,
  chunkSize = CHUNK_SIZE,
  overlap = CHUNK_OVERLAP
): string[] {
  const normalized = rawText
    .replace(/\r\n/g, "\n")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim()

  if (normalized.length === 0) return []
  if (normalized.length <= chunkSize) return [normalized]

  const safeOverlap = Math.min(overlap, Math.floor(chunkSize / 3))
  const chunks: string[] = []
  let start = 0

  while (start < normalized.length) {
    const rawEnd = Math.min(start + chunkSize, normalized.length)
    const end =
      rawEnd === normalized.length
        ? rawEnd
        : findNaturalBreak(normalized, start, rawEnd)

    const piece = normalized.slice(start, end).trim()
    if (piece.length > 0) {
      chunks.push(piece)
    }

    if (end >= normalized.length) break
    const nextStart = Math.max(start + 1, end - safeOverlap)
    start = nextStart
  }

  return chunks
}

/**
 * Mengambil sampel merata dari awal sampai akhir buku jika jumlah chunk isi melebihi batas.
 */
export function sampleChunksEvenly(
  contentChunks: string[],
  maxContentChunks: number
): string[] {
  if (maxContentChunks <= 0) return []
  if (contentChunks.length <= maxContentChunks) return contentChunks
  if (maxContentChunks === 1) return [contentChunks[0]]

  const sampled: string[] = []
  const lastIdx = contentChunks.length - 1

  for (let i = 0; i < maxContentChunks; i++) {
    const idx = Math.round((i * lastIdx) / (maxContentChunks - 1))
    sampled.push(contentChunks[idx])
  }

  return sampled
}

/**
 * Menyiapkan daftar chunk final untuk buku (maks. MAX_CHUNKS_PER_BOOK = 40 termasuk chunk 0).
 */
export function prepareBookChunks(
  meta: BookMetadataForChunk,
  extractedText: string
): PreparedBookChunks {
  const chunk0 = buildMetadataChunk(meta)
  const cleanText = extractedText.trim()

  if (cleanText.length < MIN_READABLE_TEXT_LENGTH) {
    return { chunks: [chunk0], isLimited: true }
  }

  const allContentChunks = splitContentIntoChunks(cleanText)
  const maxContent = MAX_CHUNKS_PER_BOOK - 1
  const selectedContent = sampleChunksEvenly(allContentChunks, maxContent)

  return {
    chunks: [chunk0, ...selectedContent],
    isLimited: false,
  }
}
