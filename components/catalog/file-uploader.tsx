"use client"

import { useRef, useState } from "react"
import { CheckCircle2, FileText, Loader2, Upload, X } from "lucide-react"
import { toast } from "sonner"
import { cn } from "@/lib/utils"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"

const MAX_FILE_SIZE_BYTES = 20 * 1024 * 1024 // 20 MB

export interface UploadedBookFile {
  file_path: string
  file_format: "pdf" | "epub"
  file_size_mb: number
  original_name: string
}

interface FileUploaderProps {
  value: UploadedBookFile | null
  onUploaded: (file: UploadedBookFile | null) => void
  disabled?: boolean
}

function detectFormat(file: File): "pdf" | "epub" | null {
  const lower = file.name.toLowerCase()
  if (lower.endsWith(".pdf") || file.type === "application/pdf") return "pdf"
  if (lower.endsWith(".epub") || file.type === "application/epub+zip")
    return "epub"
  return null
}

export function FileUploader({
  value,
  onUploaded,
  disabled = false,
}: FileUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)

  async function processFile(file: File) {
    setUploadError(null)

    const format = detectFormat(file)
    if (!format) {
      const msg = "Format tidak didukung. Pilih berkas PDF atau EPUB."
      setUploadError(msg)
      toast.error(msg)
      return
    }

    if (file.size <= 0 || file.size > MAX_FILE_SIZE_BYTES) {
      const msg = "Ukuran berkas melebihi batas maksimal 20 MB."
      setUploadError(msg)
      toast.error(msg)
      return
    }

    setIsUploading(true)
    try {
      const supabase = createClient()
      const filePath = `${crypto.randomUUID()}.${format}`
      const contentType =
        format === "pdf" ? "application/pdf" : "application/epub+zip"

      const { error } = await supabase.storage
        .from("books")
        .upload(filePath, file, {
          contentType,
          upsert: false,
        })

      if (error) {
        const msg =
          "Gagal mengunggah berkas ke penyimpanan. Pastikan ukuran ≤ 20 MB dan Anda memiliki izin Pustakawan."
        setUploadError(msg)
        toast.error(msg)
        return
      }

      const sizeMb = Math.max(
        0.01,
        Math.round((file.size / (1024 * 1024)) * 100) / 100
      )

      onUploaded({
        file_path: filePath,
        file_format: format,
        file_size_mb: sizeMb,
        original_name: file.name,
      })
      toast.success(`Berkas "${file.name}" berhasil diunggah.`)
    } catch {
      const msg = "Terjadi gangguan jaringan saat mengunggah berkas."
      setUploadError(msg)
      toast.error(msg)
    } finally {
      setIsUploading(false)
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <div
        onDragOver={(e) => {
          e.preventDefault()
          if (!disabled && !isUploading) setIsDragging(true)
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault()
          setIsDragging(false)
          if (disabled || isUploading) return
          const file = e.dataTransfer.files[0]
          if (file) void processFile(file)
        }}
        className={cn(
          "flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-border-input bg-base p-6 text-center transition-colors duration-150",
          isDragging && "border-primary bg-primary-soft",
          (disabled || isUploading) && "opacity-60"
        )}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,.epub,application/pdf,application/epub+zip"
          className="sr-only"
          aria-label="Pilih berkas e-book PDF atau EPUB"
          disabled={disabled || isUploading}
          onChange={(e) => {
            const file = e.target.files?.[0]
            if (file) void processFile(file)
            e.target.value = ""
          }}
        />

        <span className="inline-flex size-12 items-center justify-center rounded-xl bg-primary-soft text-primary">
          {isUploading ? (
            <Loader2 className="size-6 animate-spin" aria-hidden="true" />
          ) : (
            <Upload className="size-6" aria-hidden="true" />
          )}
        </span>

        <div className="flex flex-col gap-1">
          <p className="text-sm font-medium text-text-primary">
            {isUploading
              ? "Sedang mengunggah berkas ke penyimpanan..."
              : "Tarik dan lepas berkas e-book ke sini"}
          </p>
          <p className="text-xs text-text-secondary">
            PDF/EPUB, maks. 20 MB
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          disabled={disabled || isUploading}
          onClick={() => inputRef.current?.click()}
        >
          Pilih Berkas
        </Button>
      </div>

      {uploadError && (
        <p role="alert" className="text-sm text-status-danger-text">
          {uploadError}
        </p>
      )}

      {value && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-base p-3">
          <div className="flex min-w-0 items-center gap-3">
            <FileText
              className="size-5 shrink-0 text-primary"
              aria-hidden="true"
            />
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-text-primary">
                {value.original_name}
              </p>
              <p className="flex items-center gap-1.5 text-xs text-status-success-text">
                <CheckCircle2 className="size-3.5" aria-hidden="true" />
                <span>
                  {value.file_format.toUpperCase()} · {value.file_size_mb} MB ·
                  Siap disimpan
                </span>
              </p>
            </div>
          </div>

          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Hapus berkas yang dipilih"
            disabled={disabled || isUploading}
            onClick={() => onUploaded(null)}
          >
            <X className="size-4" aria-hidden="true" />
          </Button>
        </div>
      )}
    </div>
  )
}
