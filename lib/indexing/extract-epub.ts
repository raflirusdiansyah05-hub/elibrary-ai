import "server-only"
import JSZip from "jszip"
import { parse } from "node-html-parser"

/**
 * Mengekstrak teks bersih dari berkas EPUB dengan membaca dokumen HTML/XHTML
 * di dalam arsip ZIP menggunakan jszip dan node-html-parser.
 */
export async function extractEpubText(buffer: ArrayBuffer): Promise<string> {
  const zip = await JSZip.loadAsync(buffer)
  const htmlPaths: string[] = []

  zip.forEach((relativePath, file) => {
    if (
      !file.dir &&
      /\.(xhtml|html|htm)$/i.test(relativePath) &&
      !relativePath.toLowerCase().includes("nav.")
    ) {
      htmlPaths.push(relativePath)
    }
  })

  htmlPaths.sort((a, b) => a.localeCompare(b))

  const sections: string[] = []
  for (const path of htmlPaths) {
    const file = zip.file(path)
    if (!file) continue

    const html = await file.async("string")
    const root = parse(html)
    root.querySelectorAll("script, style").forEach((el) => el.remove())

    const text = (root.textContent ?? "")
      .replace(/[ \t]+/g, " ")
      .replace(/\n{3,}/g, "\n\n")
      .trim()

    if (text.length > 0) {
      sections.push(text)
    }
  }

  return sections.join("\n\n")
}
