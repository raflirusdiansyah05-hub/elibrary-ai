import "server-only"
import { extractText } from "unpdf"

/**
 * Mengekstrak teks mentah dari buffer PDF menggunakan unpdf di server.
 */
export async function extractPdfText(buffer: ArrayBuffer): Promise<string> {
  const result = await extractText(new Uint8Array(buffer), {
    mergePages: true,
  })
  return typeof result.text === "string" ? result.text : ""
}
