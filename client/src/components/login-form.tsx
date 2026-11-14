import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { useState } from "react"
import { CircleAlert } from "lucide-react"

interface LoginFormProps {
  className?: string | null
  setToken: React.Dispatch<React.SetStateAction<string | null>>
  props?: React.ComponentProps<"div">
}

interface IData {
  message: string
  token?: string
  error?: {
    message: string
  }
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
  }
  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPassword(e.target.value)
  }
  const handleSubmit = async (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()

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

    const data: IData = await response.json()
    if (!response.ok) {
      return setErrors(data.error?.message ?? "")
    }

    if (!data.token) throw new Error("Something went wrong.")
    localStorage.setItem("token", data.token)
    setToken(data.token)
  }

  return (
    <div
      className={cn(
        "flex min-h-svh items-center justify-center bg-background px-4",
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
              {errors && (
                <p
                  role="alert"
                  className="flex items-center gap-2 text-[13px] text-destructive"
                >
                  <CircleAlert className="size-4 shrink-0" />
                  {errors}
                </p>
              )}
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
              {errors && (
                <p
                  role="alert"
                  className="flex items-center gap-2 text-[13px] text-destructive"
                >
                  <CircleAlert className="size-4 shrink-0" />
                  {errors}
                </p>
              )}
            </Field>
            <Button type="submit" className="w-full">
              Log in
            </Button>
          </FieldGroup>
        </form>

        <p className="text-center text-[13px] text-muted-foreground">
          No account?{" "}
          <a
            href="#"
            className="text-foreground underline-offset-4 hover:underline"
          >
            Sign up
          </a>
        </p>
      </div>
    </div>
  )
}
