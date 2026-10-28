import { useState, useEffect } from "react"
import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardDescription,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Table,
  // TableBody,
  TableCell,
  // TableHead,
  // TableHeader,
  TableRow,
} from "@/components/ui/table"

interface Shift {
  id: number
  shift_date: string
  shift_type: string
  shift_hours: number
}

export function App() {
  const [shifts, setShifts] = useState<Shift[] | null>(null)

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
  if (!shifts) return null

  return (
    <main className="mx-auto flex min-h-svh w-full max-w-2xl flex-col gap-6 p-4 sm:p-6">
      <header className="flex items-baseline justify-between">
        <h1 className="font-mono text-2xl tracking-tight uppercase">
          October shift logs
        </h1>
      </header>

      <Card>
        <CardHeader>
          <CardDescription>Current pay period</CardDescription>
          <CardTitle className="text-4xl font-semibold tabular-nums">
            {/* your period total */}
            <span className="ml-1 text-lg font-normal text-muted-foreground">
              h
            </span>
          </CardTitle>
        </CardHeader>
      </Card>

      <CardContent>
        <Table>
          {shifts.map((shift) => (
            <TableRow key={shift.id}>
              <TableCell className="font-medium">
                {shift.shift_date /* your date formatting */}
              </TableCell>
              <TableCell>
                <Badge variant="secondary">
                  {shift.shift_type /* your label */}
                </Badge>
              </TableCell>
              <TableCell className="text-right tabular-nums">
                {shift.shift_hours} h
              </TableCell>
            </TableRow>
          ))}
        </Table>
      </CardContent>
    </main>
  )
}

export default App
