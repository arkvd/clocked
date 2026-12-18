import { toast } from "sonner"
import type { HTTPRequestType } from "./types"
import { endOfMonth, format } from "date-fns"

// "2026-12-15" -> local midnight on Dec 15. new Date("2026-12-15") would be UTC
// midnight, which is Dec 14 evening in Toronto.
export function parseShiftDate(date: string) {
  const [year, month, day] = date.split("-").map(Number)
  return new Date(year, month - 1, day)
}

export function formatDate(date: string) {
  const options: Intl.DateTimeFormatOptions = {
    weekday: "short",
    month: "short",
    day: "numeric",
  }
  return parseShiftDate(date).toLocaleDateString(undefined, options)
}

export function getPeriod(date: Date) {
  const today = date.getDate()
  const year = date.getFullYear()
  const month = date.getMonth()
  let period
  if (today >= 16) period = 2
  else period = 1
  return `${year}-${(month + 1).toString().padStart(2, "0")}-${period}`
}

export function getPreviousPeriod(current: string) {
  const currentDate = current.split("-")
  const period = Number(currentDate[2])
  let year = Number(currentDate[0])
  const month = Number(currentDate[1])

  if (period == 2) {
    return `${year}-${month.toString().padStart(2, "0")}-1`
  }

  let lastMonth = month - 1
  if (lastMonth === 0) {
    lastMonth = 12
    year = year - 1
  }
  return `${year}-${lastMonth.toString().padStart(2, "0")}-2`
}

export function getNextPeriod(current: string) {
  const currentDate = current.split("-")
  let year = Number(currentDate[0])
  const month = Number(currentDate[1])
  const period = Number(currentDate[2])

  if (period == 1) {
    return `${year}-${month.toString().padStart(2, "0")}-2`
  }

  let nextMonth = month + 1
  if (nextMonth === 13) {
    nextMonth = 1
    year = year + 1
  }
  return `${year}-${nextMonth.toString().padStart(2, "0")}-1`
}

export const authRequest = (
  httpReq: HTTPRequestType,
  token: string,
  reqBody?: unknown
) => {
  return {
    method: httpReq,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(reqBody),
  }
}

interface IPayload {
  id: number
  username: string
  role: "user" | "admin"
}

export const decodePayload = (token: string): IPayload => {
  const base64Url = token.split(".")[1]
  const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/")
  return JSON.parse(window.atob(base64))
}

export async function copyTextToClipboard(text: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(text)
    toast.success("Token copied to clipboard")
  } catch (error) {
    toast.error("Failed to copy token")
    console.error(error)
  }
}

export const formatPeriod = (currentPeriod: string) => {
  const [year, month, half] = currentPeriod.split("-").map(Number)
  const start = new Date(year, month - 1, half === 1 ? 1 : 16)
  const end = half === 1 ? new Date(year, month - 1, 15) : endOfMonth(start)

  return `${format(start, "MMM d")} – ${format(end, "d")}, ${year}`
}
