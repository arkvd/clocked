import { useState, useEffect } from "react"
// import { Badge } from "@/components/ui/badge"
// import {
//   Card,
//   CardDescription,
//   CardContent,
//   CardHeader,
//   CardTitle,
// } from "@/components/ui/card"
// import {
//   Table,
//   TableBody,
//   TableCell,
//   TableHead,
//   TableHeader,
//   TableRow,
// } from "@/components/ui/table"

interface Shift {
  id: number
  shift_date: string
  shift_type: string
  shift_hours: number
}

interface Period {
  sum: string
}

function formatDate(date: string) {
  const options: Intl.DateTimeFormatOptions = {
    weekday: "short",
    month: "short",
    day: "numeric",
  }
  const dateString = date
  const dateObject = new Date(dateString)
  return dateObject.toLocaleDateString(undefined, options)
}

type ShiftType = "fullDay" | "halfDay" | "customDay"
const shiftTypes: Record<ShiftType, string> = {
  fullDay: "Full day",
  halfDay: "Half day",
  customDay: "Custom",
}

function getPeriod() {
  const today = new Date().getDate()
  const year = new Date().getFullYear()
  const month = new Date().getMonth()
  let period
  if (today >= 16) period = 2
  else period = 1
  return `${year}-${(month + 1).toString().padStart(2, "0")}-${period}`
}

export function App() {
  const [shifts, setShifts] = useState<Shift[] | null>(null)
  const [period, setPeriod] = useState<Period[] | null>(null)

  useEffect(() => {
    const fetchShifts = async () => {
      const response = await fetch("/api/shifts")

      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`)
      }
      const data: Shift[] = await response.json()
      setShifts(data)
    }

    fetchShifts()
  }, [])

  useEffect(() => {
    const fetchPeriod = async () => {
      const currentPeriod = getPeriod()
      const response = await fetch(`/api/shifts/period/${currentPeriod}`)

      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`)
      }
      const data: Period[] = await response.json()
      setPeriod(data)
    }

    fetchPeriod()
  }, [])
  if (!period) return null
  if (!shifts) return null

  return (
    <div className="min-h-svh bg-background text-foreground">
      <header className="sticky top-0 z-10 border-b border-border bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-xl items-center justify-between px-4 py-3">
          <h1 className="text-[15px] font-semibold tracking-tight">Clocked</h1>
          <span className="text-[13px] text-muted-foreground">Shift log</span>
        </div>
      </header>

      <main className="mx-auto flex max-w-xl flex-col gap-10 px-4 py-8">
        <section className="flex flex-col gap-1">
          <h2 className="text-[13px] text-muted-foreground">
            Current pay period
          </h2>
          <p className="text-6xl font-semibold tracking-tighter tabular-nums">
            {period.map((p) => p.sum)}
            <span className="ml-1 text-2xl font-normal text-muted-foreground">
              h
            </span>
          </p>
        </section>

        <section className="flex flex-col">
          <h2 className="border-b border-border pb-2 text-[13px] text-muted-foreground">
            Shifts
          </h2>
          <ul>
            {shifts.map((shift) => (
              <li
                key={shift.id}
                className="flex items-center justify-between gap-4 border-b border-border py-3"
              >
                <div className="flex min-w-0 flex-col">
                  <span className="truncate text-[15px] font-medium">
                    {formatDate(shift.shift_date)}
                  </span>
                  <span className="text-[13px] text-muted-foreground">
                    {shiftTypes[shift.shift_type as ShiftType]}
                  </span>
                </div>
                <span className="text-[15px] tabular-nums">
                  {shift.shift_hours}
                  <span className="ml-0.5 text-muted-foreground">h</span>
                </span>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </div>
  )
}

export default App
