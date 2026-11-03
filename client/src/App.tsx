import { CalendarIcon, MoreHorizontal } from "lucide-react"
import React, { useState, useEffect } from "react"
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  // DropdownMenuLabel,
  DropdownMenuItem,
  // DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Calendar } from "@/components/ui/calendar"
import { format } from "date-fns"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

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

function getPreviousPeriod() {
  const now = new Date()
  const today = now.getDate()
  let year = now.getFullYear()
  const thisMonth = now.getMonth() + 1

  if (today >= 16) {
    return `${year}-${thisMonth.toString().padStart(2, "0")}-1`
  }

  let lastMonth = thisMonth - 1
  if (lastMonth === 0) {
    lastMonth = 12
    year = year - 1
  }
  return `${year}-${lastMonth.toString().padStart(2, "0")}-2`
}

export function App() {
  const [shifts, setShifts] = useState<Shift[] | null>(null)
  const [period, setPeriod] = useState<Period[] | null>(null)
  const [previousPeriod, setPreviousPeriod] = useState<Period[] | null>(null)
  const [isDialogOpen, setIsDialogOpen] = useState<boolean>(false)
  const [selectedItem, setSelectedItem] = useState<Shift | null>(null)

  const fetchShifts = async () => {
    const response = await fetch("/api/shifts")

    if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`)
    }
    const data: Shift[] = await response.json()
    setShifts(data)
  }

  const fetchPeriod = async () => {
    const currentPeriod = getPeriod()
    const response = await fetch(`/api/shifts/period/${currentPeriod}`)

    if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`)
    }
    const data: Period[] = await response.json()
    setPeriod(data)
  }

  const fetchPreviousPeriod = async () => {
    const previousPeriod = getPreviousPeriod()
    const response = await fetch(`/api/shifts/period/${previousPeriod}`)

    if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`)
    }
    const data: Period[] = await response.json()
    setPreviousPeriod(data)
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchPreviousPeriod()
    fetchShifts()
    fetchPeriod()
  }, [])

  const handleDelete = async (id: number) => {
    const response = await fetch(`/api/shifts/${id}`, { method: "Delete" })
    if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`)
    }

    const removeShift = (id: number) => {
      setShifts((prevShifts) =>
        (prevShifts ?? []).filter((item) => item.id !== id)
      )
    }

    const result = await response.json()
    if (result.status === 200) {
      removeShift(id)
      fetchPeriod()
      fetchPreviousPeriod()
    }
  }

  const handleSelectedItem = (item: Shift) => {
    setSelectedItem(item)
  }

  const handleHoursChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // if (!e.target.value) return
    setSelectedItem((prev) => {
      return prev ? { ...prev, shift_hours: Number(e.target.value) } : prev
    })
  }

  const handleSubmit = async (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()

    try {
      const response = await fetch(`/api/shifts/${selectedItem?.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          shiftDate: selectedItem?.shift_date,
          shiftType: selectedItem?.shift_type,
          shiftHours: selectedItem?.shift_hours,
        }),
      })

      if (!response.ok) throw new Error("Network response was not ok")

      const result = await response.json()
      setIsDialogOpen(false)
      fetchPreviousPeriod()
      fetchShifts()
      fetchPeriod()
      console.log(result)
    } catch (error: any) {
      console.error(error.message)
    }
  }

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
        <section className="flex flex-row justify-between">
          <section>
            <h2 className="text-[13px] text-muted-foreground">
              Current pay period
            </h2>
            <p className="text-6xl font-semibold tracking-tighter tabular-nums">
              {period.map((p) => p.sum ?? 0)}
              <span className="ml-1 text-2xl font-normal text-muted-foreground">
                h
              </span>
            </p>
          </section>
          <section>
            <h2 className="text-[13px] text-muted-foreground">
              Previous pay period
            </h2>
            <p className="text-2xl font-semibold tracking-tighter text-muted-foreground tabular-nums">
              {previousPeriod?.map((p) => p.sum ?? 0)}
              <span className="ml-1 text-xl font-normal text-muted-foreground">
                h
              </span>
            </p>
          </section>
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
                onClick={() => handleSelectedItem(shift)}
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
                <DropdownMenu>
                  <DropdownMenuTrigger
                    render={<Button variant="ghost" className="h-8 w-8 p-0" />}
                  >
                    <span className="sr-only">Open menu</span>
                    <MoreHorizontal className="h-4 w-4" />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem
                      onClick={() => setIsDialogOpen((prev) => !prev)}
                    >
                      Edit
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleDelete(shift.id)}>
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </li>
            ))}

            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogContent className="sm:max-w-sm">
                <form onSubmit={handleSubmit}>
                  <DialogHeader>
                    <DialogTitle>Edit shift</DialogTitle>
                    <DialogDescription>
                      Make changes to a shift here. Click save when you&apos;re
                      done.
                    </DialogDescription>
                  </DialogHeader>
                  <FieldGroup>
                    <Field>
                      <Label htmlFor="date">Date</Label>
                      <Popover>
                        <PopoverTrigger
                          render={
                            <Button
                              variant="outline"
                              data-empty={!selectedItem?.shift_date}
                              className="justify-start text-left font-normal data-[empty=true]:text-muted-foreground"
                            />
                          }
                        >
                          <CalendarIcon />
                          {selectedItem?.shift_date ? (
                            format(selectedItem?.shift_date, "PPP")
                          ) : (
                            <span>Pick a date</span>
                          )}
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0">
                          <Calendar
                            mode="single"
                            selected={new Date(selectedItem?.shift_date || "")}
                            defaultMonth={
                              new Date(selectedItem?.shift_date || "")
                            }
                            onSelect={(newDate) => {
                              if (!newDate) return
                              setSelectedItem((prev) =>
                                prev
                                  ? {
                                      ...prev,
                                      shift_date: new Date(
                                        newDate
                                      ).toISOString(),
                                    }
                                  : prev
                              )
                            }}
                          />
                        </PopoverContent>
                      </Popover>
                    </Field>

                    <Field>
                      <Label htmlFor="shiftType">Type</Label>
                      <Select
                        id="shiftType"
                        name="shiftType"
                        items={shiftTypes}
                        value={selectedItem?.shift_type}
                        onValueChange={(newType) => {
                          if (!newType) return
                          setSelectedItem((prev) =>
                            prev
                              ? { ...prev, shift_type: newType as string }
                              : prev
                          )
                        }}
                      >
                        <SelectTrigger>
                          <SelectValue
                            placeholder={`${shiftTypes[selectedItem?.shift_type as ShiftType]}`}
                          />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            {Object.entries(shiftTypes).map(([key, value]) => (
                              <SelectItem key={key} value={key}>
                                {value}
                              </SelectItem>
                            ))}
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                    </Field>

                    <Field>
                      <FieldLabel htmlFor="shiftHours">Hours</FieldLabel>
                      <Input
                        id="shiftHours"
                        type="number"
                        value={selectedItem?.shift_hours}
                        onChange={handleHoursChange}
                        className="[appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                      />
                    </Field>
                  </FieldGroup>
                  <DialogFooter>
                    <DialogClose
                      render={<Button variant="outline">Cancel</Button>}
                    />
                    <Button type="submit">Save changes</Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </ul>
        </section>
      </main>
    </div>
  )
}

export default App
