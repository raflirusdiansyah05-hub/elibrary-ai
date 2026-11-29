import { readFileSync } from "node:fs"
import path from "node:path"
import { createClient } from "@supabase/supabase-js"
import type { Database } from "../types/database"

function loadEnvLocal() {
  const envPath = path.resolve(process.cwd(), ".env.local")
  const raw = readFileSync(envPath, "utf8")
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith("#")) continue
    const eqIdx = trimmed.indexOf("=")
    if (eqIdx === -1) continue
    const key = trimmed.slice(0, eqIdx).trim()
    let val = trimmed.slice(eqIdx + 1).trim()
    if (val.includes("#")) val = val.split("#")[0].trim()
    if (!process.env[key]) process.env[key] = val
  }
}

async function main() {
  loadEnvLocal()

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
  const secretKey = process.env.SUPABASE_SECRET_KEY!

  const pubClient = createClient<Database>(url, publishableKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  })
  const admin = createClient<Database>(url, secretKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  })

  // 1. Uji akses client tanpa secret key terhadap book_embeddings, match_books, borrowings, users, & storage
  const embRes = await pubClient.from("book_embeddings").select("id").limit(1)
  if (!embRes.error && (embRes.data?.length ?? 0) > 0) {
    throw new Error("SECURITY FAIL: client publik bisa membaca book_embeddings!")
  }
  console.log("[PASS] book_embeddings tidak dapat dibaca oleh client publik.")

  const rpcRes = await pubClient.rpc("match_books", {
    query_embedding: JSON.stringify(new Array(1536).fill(0)),
    p_model: "gemini-embedding-2",
    p_threshold: 0.5,
    p_count: 5,
  })
  if (!rpcRes.error) {
    throw new Error("SECURITY FAIL: client publik bisa memanggil match_books!")
  }
  console.log("[PASS] match_books ditolak untuk client publik:", rpcRes.error.message)

  const insertBorrowRes = await pubClient.from("borrowings").insert({
    user_id: "00000000-0000-4000-8000-000000000000",
    book_id: "00000000-0000-4000-8000-000000000000",
    due_date: new Date().toISOString(),
  })
  if (!insertBorrowRes.error) {
    throw new Error("SECURITY FAIL: client publik bisa insert ke borrowings!")
  }
  console.log("[PASS] insert langsung ke borrowings ditolak:", insertBorrowRes.error.message)

  const updateRoleRes = await pubClient
    .from("users")
    .update({ role_id: 3 })
    .eq("email", "fake@example.com")
  if (!updateRoleRes.error) {
    throw new Error("SECURITY FAIL: client publik bisa mengubah users.role_id!")
  }
  console.log("[PASS] update users.role_id ditolak:", updateRoleRes.error.message)

  const { data: oneFile } = await admin
    .from("book_files")
    .select("file_path")
    .limit(1)
    .single()
  if (oneFile) {
    const dlRes = await pubClient.storage.from("books").download(oneFile.file_path)
    if (!dlRes.error) {
      throw new Error("SECURITY FAIL: file di bucket 'books' bisa diunduh tanpa signed URL!")
    }
    console.log("[PASS] unduh file bucket 'books' tanpa signed URL ditolak.")
  }

  console.log("\nSeluruh uji keamanan database RLS & Storage LULUS.")
}

main().catch((err) => {
  console.error("SECURITY TEST ERROR:", err)
  process.exit(1)
})
