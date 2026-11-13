import { authRequest } from "@/utils"
import { useEffect, useState } from "react"
import { Button } from "./ui/button"

interface ApprovalsProps {
  token: string
}

interface IApproval {
  id: number
  role: "user"
  username: string
  is_approved: boolean
}

export default function Approvals({ token }: ApprovalsProps) {
  const [pendingApprovals, setPendingApprovals] = useState<IApproval[] | null>(
    null
  )
  const fetchApprovalStatus = async () => {
    const response = await fetch("/api/users", authRequest("GET", token))

    if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`)
    }
    const data: IApproval[] = await response.json()
    setPendingApprovals(data)
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchApprovalStatus()
  }, [])

  const handleApprove = async (id: number) => {
    try {
      const response = await fetch(
        `/api/users/approve/${id}`,
        authRequest("PUT", token)
      )

      if (!response.ok) throw new Error("Network response was not ok")

      await response.json()
      fetchApprovalStatus()
    } catch (error) {
      console.error(error)
    }
  }

  if (!pendingApprovals) return null

  return (
    <main className="mx-auto flex max-w-xl flex-col gap-10 px-4 py-8">
      <section className="flex flex-col">
        <h2 className="border-b border-border pb-2 text-[13px] text-muted-foreground">
          Users
        </h2>
        <ul>
          {pendingApprovals.map((user) => (
            <li
              key={user.id}
              className="flex items-center justify-between gap-4 border-b border-border py-3"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-[13px] font-medium uppercase">
                  {user.username.charAt(0)}
                </span>
                <div className="flex min-w-0 flex-col">
                  <span className="truncate text-[15px] font-medium">
                    {user.username}
                  </span>
                  <span className="text-[13px] text-muted-foreground">
                    {user.is_approved ? "Approved" : "Waiting for approval"}
                  </span>
                </div>
              </div>
              {!user.is_approved && (
                <Button
                  size="sm"
                  className="h-8 text-[13px]"
                  onClick={() => handleApprove(user.id)}
                >
                  Approve
                </Button>
              )}
            </li>
          ))}
        </ul>
      </section>
    </main>
  )
}
