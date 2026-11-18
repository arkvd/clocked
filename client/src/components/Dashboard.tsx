import React, { useState, useEffect } from "react"
import PayPeriod from "@/components/PayPeriod"
import EditShiftDialog from "@/components/EditShiftDialog"
import type { Shift, Period, IError } from "@/types"
import DisplayShifts from "@/components/DisplayShifts"
import { authRequest, getPeriod } from "@/utils"
import { Button } from "./ui/button"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { toast } from "sonner"

interface DashboardProps {
  token: string
}

export default function Dashboard({ token }: DashboardProps) {
  const [shifts, setShifts] = useState<Shift[] | null>(null)
  const [sum, setSum] = useState<number | null>(null)
  const [isDialogOpen, setIsDialogOpen] = useState<boolean>(false)
  const [selectedItem, setSelectedItem] = useState<Shift | null>(null)
  const [periodKeys, setPeriodKeys] = useState<string[]>([])
  const [currentPeriod, setCurrentPeriod] = useState<string | null>(
    getPeriod(new Date())
  )

  const fetchShifts = async () => {
    const response = await fetch(
      `/api/shifts/period/${currentPeriod}/list`,
      authRequest("GET", token)
    )
    if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`)
    }
    const data: Shift[] = await response.json()
    setShifts(data)
    fetchAllShifts()
  }

  const fetchPeriodSum = async () => {
    const response = await fetch(
      `/api/shifts/period/${currentPeriod}/sum`,
      authRequest("GET", token)
    )
    if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`)
    }
    const data: Period = await response.json()
    setSum(data.sum)
  }

  const fetchAllShifts = async () => {
    const response = await fetch(`/api/shifts`, authRequest("GET", token))
    if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`)
    }
    const data: Shift[] = await response.json()
    const shiftsByPeriod = new Map<string, string[]>()
    data.forEach((shift) => {
      const period = getPeriod(new Date(shift.shift_date))
      if (!shiftsByPeriod.get(period)) shiftsByPeriod.set(period, [])
      shiftsByPeriod.get(period)?.push(shift.shift_date)
    })
    const today = getPeriod(new Date())
    if (shiftsByPeriod.has(today)) {
      setPeriodKeys([...shiftsByPeriod.keys()])
    } else {
      setPeriodKeys([...shiftsByPeriod.keys(), today])
    }
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchShifts()
    fetchPeriodSum()
  }, [currentPeriod])

  const handleDelete = async (id: number) => {
    try {
      const response = await fetch(
        `/api/shifts/${id}`,
        authRequest("DELETE", token)
      )
      const data: IError = await response.json()
      if (!response.ok) {
        toast.error(data.error?.message ?? "Couldn't delete the shift")
        return
      }
      const removeShift = (id: number) => {
        setShifts((prevShifts) =>
          (prevShifts ?? []).filter((item) => item.id !== id)
        )
      }
      removeShift(id)
      fetchPeriodSum()
      toast.success("Deleted the shift")
    } catch (error) {
      toast.error(`Couldn't reach the server. Try again.`)
      console.error(error)
    }
  }

  const handleSelectedItem = (item: Shift) => {
    setSelectedItem(item)
  }

  const handleHoursChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSelectedItem((prev) => {
      return prev
        ? {
            ...prev,
            shift_hours: Number(e.target.value),
          }
        : prev
    })
  }

  const handleSubmit = async (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()
    try {
      const jsonBody = {
        shiftDate: selectedItem?.shift_date,
        shiftType: selectedItem?.shift_type,
        shiftHours: selectedItem?.shift_hours,
      }
      const response = await fetch(
        `/api/shifts/${selectedItem?.id}`,
        authRequest("PUT", token, jsonBody)
      )
      const data: IError = await response.json()
      if (!response.ok) {
        toast.error(data.error?.message ?? "Couldn't update the shift")
        return
      }
      setIsDialogOpen(false)
      fetchShifts()
      fetchPeriodSum()
      toast.success("Shift updated.")
    } catch (error) {
      toast.error(`Couldn't reach the server. Try again.`)
      console.error(error)
    }
  }

  const handleLeftArrow = () => {
    const current = periodKeys.indexOf(currentPeriod ?? "") - 1
    if (current !== -1) {
      setCurrentPeriod(periodKeys[current])
    }
  }

  const handleRightArrow = () => {
    const current = periodKeys.indexOf(currentPeriod ?? "") + 1
    if (current !== periodKeys.length) {
      setCurrentPeriod(periodKeys[current])
    }
  }

  if (sum === null) return null
  if (!shifts) return null

  return (
    <>
      <main className="mx-auto flex max-w-xl flex-col gap-2 px-4 py-4">
        <div className="flex items-center justify-between">
          <Button
            variant="ghost"
            size="icon"
            className="size-8 text-muted-foreground hover:text-foreground"
            onClick={handleLeftArrow}
          >
            <ChevronLeft className="size-6" />
            <span className="sr-only">Previous pay period</span>
          </Button>
          <div className="flex flex-col items-center">
            <span className="text-[15px] font-medium tabular-nums">
              {currentPeriod}
            </span>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="size-8 text-muted-foreground hover:text-foreground"
            onClick={handleRightArrow}
          >
            <ChevronRight className="size-6" />
            <span className="sr-only">Next pay period</span>
          </Button>
        </div>
        <section className="sticky top-10 z-0 -mx-4 flex flex-row justify-between bg-background/80 px-4 py-6 backdrop-blur-xl">
          <PayPeriod sum={sum} title="Current" key={sum} />
        </section>
        <DisplayShifts
          shifts={shifts}
          handleSelectedItem={handleSelectedItem}
          setIsDialogOpen={setIsDialogOpen}
          handleDelete={handleDelete}
        />
      </main>
      <EditShiftDialog
        isDialogOpen={isDialogOpen}
        setIsDialogOpen={setIsDialogOpen}
        handleSubmit={handleSubmit}
        selectedItem={selectedItem}
        setSelectedItem={setSelectedItem}
        handleHoursChange={handleHoursChange}
      />
    </>
  )
}
