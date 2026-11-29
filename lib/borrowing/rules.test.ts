import { describe, expect, it } from "vitest"
import {
  calculateRemainingDays,
  isBorrowingReadable,
  mapBorrowingSqlError,
} from "@/lib/borrowing/rules"

describe("mapBorrowingSqlError", () => {
  it("memetakan kode error SQL peminjaman ke status HTTP dan kode yang tepat", () => {
    expect(mapBorrowingSqlError("FORBIDDEN")).toMatchObject({
      status: 403,
      code: "FORBIDDEN",
    })
    expect(mapBorrowingSqlError("BOOK_NOT_FOUND")).toMatchObject({
      status: 404,
      code: "BOOK_NOT_FOUND",
    })
    expect(mapBorrowingSqlError("NOT_FOUND")).toMatchObject({
      status: 404,
      code: "BORROWING_NOT_FOUND",
    })
    expect(mapBorrowingSqlError("ALREADY_BORROWED")).toMatchObject({
      status: 409,
      code: "ALREADY_BORROWED",
    })
    expect(mapBorrowingSqlError("LIMIT_REACHED")).toMatchObject({
      status: 409,
      code: "LIMIT_REACHED",
    })
    expect(mapBorrowingSqlError("EXTENSION_LIMIT")).toMatchObject({
      status: 409,
      code: "EXTENSION_LIMIT",
    })
    expect(mapBorrowingSqlError("NOT_ACTIVE")).toMatchObject({
      status: 409,
      code: "NOT_ACTIVE",
    })
  })
})

describe("calculateRemainingDays", () => {
  it("menghitung sisa hari aktif, jatuh tempo <= 2 hari, dan kedaluwarsa", () => {
    const now = new Date("2026-11-30T00:00:00Z")

    const fiveDaysLeft = calculateRemainingDays("2026-12-05T12:00:00Z", now)
    expect(fiveDaysLeft.isExpired).toBe(false)
    expect(fiveDaysLeft.isExpiringSoon).toBe(false)
    expect(fiveDaysLeft.remainingDays).toBe(5)

    const twoDaysLeft = calculateRemainingDays("2026-12-02T01:00:00Z", now)
    expect(twoDaysLeft.isExpired).toBe(false)
    expect(twoDaysLeft.isExpiringSoon).toBe(true)
    expect(twoDaysLeft.remainingDays).toBe(2)

    const expired = calculateRemainingDays("2026-11-29T23:59:00Z", now)
    expect(expired.isExpired).toBe(true)
    expect(expired.remainingDays).toBe(0)
  })
})

describe("isBorrowingReadable", () => {
  const now = new Date("2026-11-30T00:00:00Z")

  it("mengizinkan baca hanya jika pemilik cocok, status 'dipinjam', dan belum jatuh tempo", () => {
    expect(
      isBorrowingReadable(
        {
          user_id: "user-1",
          status: "dipinjam",
          due_date: "2026-12-03T00:00:00Z",
        },
        "user-1",
        now
      )
    ).toBe(true)
  })

  it("menolak akses baca jika bukan pemilik, sudah dikembalikan, atau sudah lewat jatuh tempo", () => {
    expect(
      isBorrowingReadable(
        {
          user_id: "user-2",
          status: "dipinjam",
          due_date: "2026-12-03T00:00:00Z",
        },
        "user-1",
        now
      )
    ).toBe(false)

    expect(
      isBorrowingReadable(
        {
          user_id: "user-1",
          status: "dikembalikan",
          due_date: "2026-12-03T00:00:00Z",
        },
        "user-1",
        now
      )
    ).toBe(false)

    expect(
      isBorrowingReadable(
        {
          user_id: "user-1",
          status: "dipinjam",
          due_date: "2026-11-29T00:00:00Z",
        },
        "user-1",
        now
      )
    ).toBe(false)
  })
})
