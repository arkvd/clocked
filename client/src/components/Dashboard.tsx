import React, { useState, useEffect } from "react"
import PayPeriod from "@/components/PayPeriod"
import EditShiftDialog from "@/components/EditShiftDialog"
import type { Shift, Period } from "@/types"
import DisplayShifts from "@/components/DisplayShifts"
import {
  authRequest,
  decodePayload,
  getPeriod,
  getPreviousPeriod,
} from "@/utils"
import AccountMenu from "./AccountMenu"

interface TokenProps {
  token: string
  setToken: React.Dispatch<React.SetStateAction<string | null>>
}

export default function Dashboard({ token, setToken }: TokenProps) {
  const [shifts, setShifts] = useState<Shift[] | null>(null)
  const [period, setPeriod] = useState<Period[] | null>(null)
  const [previousPeriod, setPreviousPeriod] = useState<Period[] | null>(null)
  const [isDialogOpen, setIsDialogOpen] = useState<boolean>(false)
  const [selectedItem, setSelectedItem] = useState<Shift | null>(null)

  const fetchShifts = async () => {
    const response = await fetch("/api/shifts", authRequest("GET", token))

    if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`)
    }
    const data: Shift[] = await response.json()
    setShifts(data)
  }

  const fetchPeriod = async () => {
    const currentPeriod = getPeriod()
    const previousPeriod = getPreviousPeriod()
    const periods = [currentPeriod, previousPeriod]

    const responses = await Promise.all(
      periods.map((period) =>
        fetch(`/api/shifts/period/${period}`, authRequest("GET", token))
      )
    )

    responses.forEach((response) => {
      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`)
      }
    })

    const data = await Promise.all<Period[]>(responses.map((res) => res.json()))
    const [current, previous] = data
    setPeriod(current)
    setPreviousPeriod(previous)
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchShifts()
    fetchPeriod()
  }, [])

  const handleDelete = async (id: number) => {
    const response = await fetch(
      `/api/shifts/${id}`,
      authRequest("DELETE", token)
    )
    if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`)
    }

    const removeShift = (id: number) => {
      setShifts((prevShifts) =>
        (prevShifts ?? []).filter((item) => item.id !== id)
      )
    }

    removeShift(id)
    fetchPeriod()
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

      if (!response.ok) throw new Error("Network response was not ok")

      await response.json()
      setIsDialogOpen(false)
      fetchShifts()
      fetchPeriod()
    } catch (error) {
      console.error(error)
    }
  }

  const handleLogOut = () => {
    localStorage.removeItem("token")
    setToken(null)
  }

  const { username } = decodePayload(token)

  if (!period) return null
  if (!shifts) return null

  return (
    <div className="min-h-svh bg-background text-foreground">
      <header className="sticky top-0 z-20 border-b border-border bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-xl items-center justify-between px-4 py-3">
          <h1 className="text-[15px] font-semibold tracking-tight">Clocked</h1>
          <div className="flex items-center gap-1">
            <AccountMenu username={username} handleLogOut={handleLogOut} />
          </div>
        </div>
      </header>
      <main className="mx-auto flex max-w-xl flex-col gap-10 px-4 py-8">
        <section className="sticky top-10 z-0 -mx-4 flex flex-row justify-between bg-background/80 px-4 py-4 backdrop-blur-xl">
          {period.map((p) => {
            return <PayPeriod sum={p.sum} title="Current" key={p.sum} />
          })}
          {previousPeriod?.map((p) => {
            return (
              <PayPeriod
                sum={p.sum}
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
