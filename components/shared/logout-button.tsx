"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Loader2, LogOut } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"

interface LogoutButtonProps {
  variant?: "outline" | "ghost" | "destructive"
  className?: string
  fullWidth?: boolean
}

export function LogoutButton({
  variant = "outline",
  className,
  fullWidth = false,
}: LogoutButtonProps) {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)

  async function handleLogout() {
    setIsLoading(true)
    try {
      const res = await fetch("/api/v1/auth/logout", { method: "POST" })
      if (!res.ok) {
        toast.error("Gagal keluar dari akun. Silakan coba lagi.")
        setIsLoading(false)
        return
      }
      router.push("/login")
      router.refresh()
    } catch {
      toast.error("Terjadi gangguan jaringan saat keluar.")
      setIsLoading(false)
    }
  }

  return (
    <Button
      type="button"
      variant={variant}
      className={fullWidth ? `w-full justify-start ${className ?? ""}` : className}
      disabled={isLoading}
      onClick={handleLogout}
    >
      {isLoading ? (
        <Loader2 className="animate-spin" data-icon="inline-start" aria-hidden="true" />
      ) : (
        <LogOut data-icon="inline-start" aria-hidden="true" />
      )}
      Keluar
    </Button>
  )
}
