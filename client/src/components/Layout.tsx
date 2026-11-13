import { decodePayload } from "@/utils"
import AccountMenu from "./AccountMenu"
import Sidebar from "./Sidebar"
import type React from "react"

interface LayoutProps {
  token: string
  setToken: React.Dispatch<React.SetStateAction<string | null>>
  children: React.ReactNode
}

export default function Layout({ token, setToken, children }: LayoutProps) {
  const handleLogOut = () => {
    localStorage.removeItem("token")
    setToken(null)
  }
  const { username } = decodePayload(token)
  return (
    <div className="min-h-svh bg-background text-foreground">
      <header className="sticky top-0 z-20 border-b border-border bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-1">
            <Sidebar />
            <h1 className="text-[15px] font-semibold tracking-tight">
              Clocked
            </h1>
          </div>
          <div className="flex items-center gap-1">
            <AccountMenu username={username} handleLogOut={handleLogOut} />
          </div>
        </div>
      </header>
      {children}
    </div>
  )
}
