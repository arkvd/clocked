import React, { useState, useEffect } from "react"
import PayPeriod from "@/components/PayPeriod"
import EditShiftDialog from "@/components/EditShiftDialog"
import type { Shift, Period } from "@/types"
import DisplayShifts from "@/components/DisplayShifts"
import { getPeriod, getPreviousPeriod } from "@/utils"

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
    const previousPeriod = getPreviousPeriod()
    const responseCurrent = await fetch(`/api/shifts/period/${currentPeriod}`)
    const responsePrevious = await fetch(`/api/shifts/period/${previousPeriod}`)

    if (!responseCurrent.ok) {
      throw new Error(`HTTP error! Status: ${responseCurrent.status}`)
    }
    const dataCurrent: Period[] = await responseCurrent.json()
    setPeriod(dataCurrent)

    if (!responsePrevious.ok) {
      throw new Error(`HTTP error! Status: ${responsePrevious.status}`)
    }
    const dataPrevious: Period[] = await responsePrevious.json()
    setPreviousPeriod(dataPrevious)
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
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
    }
  }

  const handleSelectedItem = (item: Shift) => {
    setSelectedItem(item)
  }

  const handleHoursChange = (e: React.ChangeEvent<HTMLInputElement>) => {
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

      await response.json()
      setIsDialogOpen(false)
      fetchShifts()
      fetchPeriod()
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
          {period.map((p) => {
            return (
              <PayPeriod sum={`${p.sum ?? 0}`} title="Current" key={p.sum} />
            )
          })}
          {previousPeriod?.map((p) => {
            return (
              <PayPeriod
                sum={`${p.sum ?? 0}`}
                title="Previous"
                key={p.sum}
                className="text-xl"
              />
            )
          })}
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
    </div>
  )
}

export default App
