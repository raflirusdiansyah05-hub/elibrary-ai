import JSZip from "jszip"

/**
 * Memvalidasi tipe file berdasarkan magic bytes di server (bukan sekadar ekstensi).
 * - PDF: diawali '%PDF'
 * - EPUB: arsip ZIP ('PK\x03\x04') yang memiliki entri 'mimetype' berisi 'application/epub+zip'
 */
export async function validateBookFileBytes(
  buffer: ArrayBuffer,
  expectedFormat: "pdf" | "epub"
): Promise<{ valid: true } | { valid: false; reason: string }> {
  const bytes = new Uint8Array(buffer)

  if (expectedFormat === "pdf") {
    if (bytes.length < 4) {
      return { valid: false, reason: "Berkas PDF kosong atau rusak." }
    }
    const header = String.fromCharCode(bytes[0], bytes[1], bytes[2], bytes[3])
    if (header !== "%PDF") {
      return {
        valid: false,
        reason: "Header berkas tidak sesuai dengan format PDF (%PDF).",
      }
    }
    return { valid: true }
  }

  if (
    bytes.length < 4 ||
    bytes[0] !== 0x50 ||
    bytes[1] !== 0x4b ||
    bytes[2] !== 0x03 ||
    bytes[3] !== 0x04
  ) {
    return {
      valid: false,
      reason: "Header berkas tidak sesuai dengan format EPUB (ZIP).",
    }
  }

  try {
    const zip = await JSZip.loadAsync(buffer)
    const mimetypeEntry = zip.file("mimetype")
    if (!mimetypeEntry) {
      return {
        valid: false,
        reason: "Berkas EPUB tidak memiliki metadata mimetype yang valid.",
      }
    }
    const mimetypeText = (await mimetypeEntry.async("string")).trim()
    if (mimetypeText !== "application/epub+zip") {
      return {
        valid: false,
        reason: "Mimetype di dalam arsip EPUB tidak valid.",
      }
    }
    return { valid: true }
  } catch {
    return { valid: false, reason: "Berkas EPUB rusak dan tidak dapat dibaca." }
  }
}
