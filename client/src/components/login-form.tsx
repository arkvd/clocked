import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { useState } from "react"
import { CircleAlert } from "lucide-react"
import { Link } from "react-router"
import type { IError } from "@/types"
import { toast } from "sonner"

interface LoginFormProps {
  className?: string | null
  setToken: React.Dispatch<React.SetStateAction<string | null>>
  props?: React.ComponentProps<"div">
}

export default function LoginForm({
  className,
  setToken,
  ...props
}: LoginFormProps) {
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [errors, setErrors] = useState<string | null>(null)

  const handleUsernameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUsername(e.target.value)
    setErrors(null)
  }
  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPassword(e.target.value)
    setErrors(null)
  }
  const handleSubmit = async (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()
    try {
      const response = await fetch("/api/users/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: username,
          password: password,
        }),
      })

      const data: IError = await response.json()
      if (!response.ok) {
        return setErrors(data.error?.message ?? "Something went wrong")
      }

      if (!data.token) return toast.error("Something went wrong.")
      localStorage.setItem("token", data.token)
      setToken(data.token)
    } catch (error) {
      console.error(error)
      toast.error(`Couldn't reach the server. Try again.`)
    }
  }

  return (
    <div
      className={cn(
        "flex min-h-svh items-start justify-center bg-background px-4 pt-[18vh]",
        className
      )}
      {...props}
    >
      <div className="flex w-full max-w-sm flex-col gap-8">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-tight">Clocked</h1>
          <p className="text-[13px] text-muted-foreground">
            Log in to see your shifts.
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="username">Username</FieldLabel>
              <Input
                id="username"
                autoComplete="username"
                onChange={handleUsernameChange}
                required
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="password">Password</FieldLabel>
              <Input
                id="password"
                type="password"
                autoComplete="current-password"
                onChange={handlePasswordChange}
                required
              />
            </Field>
            <Button type="submit" className="w-full">
              Log in
            </Button>
            <p
              role="alert"
              className={cn(
                "flex min-h-5 items-center gap-2 rounded-md text-[13px] text-destructive",
                !errors && "invisible"
              )}
            >
              <CircleAlert className="size-4 shrink-0" />
              {errors}
            </p>
          </FieldGroup>
        </form>

        <p className="text-center text-[13px] text-muted-foreground">
          No account?{" "}
          <Link
            to="/signup"
            className="text-foreground underline-offset-4 hover:underline"
          >
            Sign up
          </Link>
        </p>
      </div>
    </div>
  )
}
