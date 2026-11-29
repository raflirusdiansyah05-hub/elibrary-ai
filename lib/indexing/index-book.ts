import "server-only"
import { getEmbeddingProvider } from "@/lib/ai"
import { createAdminClient } from "@/lib/supabase/admin"
import { prepareBookChunks } from "./chunk"
import { extractEpubText } from "./extract-epub"
import { extractPdfText } from "./extract-pdf"
import { validateBookFileBytes } from "./validate-file"

export interface IndexBookResult {
  book_id: string
  indexing_status: "siap" | "terbatas" | "gagal"
  chunk_count: number
  embedding_model: string
  error?: string
}

/**
 * Menjalankan pipeline indexing buku:
 * 1. Tandai status 'diproses'
 * 2. Unduh berkas dari Storage privat 'books' dan validasi magic bytes
 * 3. Ekstrak teks PDF/EPUB dan potong jadi chunk (maks. 40)
 * 4. Buat embedding via getEmbeddingProvider()
 * 5. Simpan embedding baru terlebih dahulu sebelum menghapus chunk usang
 * 6. Perbarui status buku ke 'siap' | 'terbatas' | 'gagal'
 */
export async function indexBook(bookId: string): Promise<IndexBookResult> {
  const admin = createAdminClient()

  const { data: book, error: bookError } = await admin
    .from("books")
    .select(
      "id, title, author, synopsis, deleted_at, categories(category_name), book_files(file_path, file_format)"
    )
    .eq("id", bookId)
    .is("deleted_at", null)
    .maybeSingle()

  if (bookError || !book) {
    throw new Error("BOOK_NOT_FOUND")
  }

  const files = (book.book_files ?? []) as Array<{
    file_path: string
    file_format: "pdf" | "epub"
  }>
  const bookFile = files[0]
  if (!bookFile) {
    await admin
      .from("books")
      .update({
        indexing_status: "gagal",
        indexing_error: "Berkas e-book tidak ditemukan.",
        updated_at: new Date().toISOString(),
      })
      .eq("id", bookId)
    throw new Error("BOOK_FILE_NOT_FOUND")
  }

  await admin
    .from("books")
    .update({
      indexing_status: "diproses",
      indexing_error: null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", bookId)

  const provider = getEmbeddingProvider()

  try {
    const { data: blob, error: downloadError } = await admin.storage
      .from("books")
      .download(bookFile.file_path)

    if (downloadError || !blob) {
      throw new Error("Gagal mengunduh berkas dari penyimpanan.")
    }

    const buffer = await blob.arrayBuffer()
    const validation = await validateBookFileBytes(buffer, bookFile.file_format)
    if (!validation.valid) {
      throw new Error(validation.reason)
    }

    const extractedText =
      bookFile.file_format === "pdf"
        ? await extractPdfText(buffer)
        : await extractEpubText(buffer)

    const categoryName =
      (book.categories as { category_name?: string } | null)?.category_name ??
      "Umum"

    const { chunks, isLimited } = prepareBookChunks(
      {
        title: book.title,
        author: book.author,
        categoryName,
        synopsis: book.synopsis,
      },
      extractedText
    )

    const vectors = await provider.embedDocuments(book.title, chunks)

    const rows = chunks.map((content_chunk, chunk_index) => ({
      book_id: book.id,
      chunk_index,
      content_chunk,
      embedding_vector: JSON.stringify(vectors[chunk_index]),
      embedding_model: provider.model,
    }))

    // Upsert embedding baru terlebih dahulu agar embedding lama tidak hilang jika penulisan gagal.
    const { error: upsertError } = await admin
      .from("book_embeddings")
      .upsert(rows, { onConflict: "book_id,embedding_model,chunk_index" })

    if (upsertError) {
      throw new Error("Gagal menyimpan vektor embedding ke database.")
    }

    // Hapus sisa chunk_index lama yang lebih besar dari jumlah chunk baru.
    await admin
      .from("book_embeddings")
      .delete()
      .eq("book_id", book.id)
      .eq("embedding_model", provider.model)
      .gte("chunk_index", chunks.length)

    const finalStatus = isLimited ? "terbatas" : "siap"
    await admin
      .from("books")
      .update({
        indexing_status: finalStatus,
        indexing_error: null,
        updated_at: new Date().toISOString(),
      })
      .eq("id", book.id)

    return {
      book_id: book.id,
      indexing_status: finalStatus,
      chunk_count: chunks.length,
      embedding_model: provider.model,
    }
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Terjadi kesalahan saat pemrosesan AI."

    await admin
      .from("books")
      .update({
        indexing_status: "gagal",
        indexing_error: message,
        updated_at: new Date().toISOString(),
      })
      .eq("id", book.id)

    return {
      book_id: book.id,
      indexing_status: "gagal",
      chunk_count: 0,
      embedding_model: provider.model,
      error: message,
    }
  }
}
