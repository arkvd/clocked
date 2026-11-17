import { CircleAlert } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { cn } from "@/lib/utils"
import { Link, useNavigate } from "react-router"
import { useState } from "react"
import { toast } from "sonner"

export function SignupForm() {
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [errors, setErrors] = useState<string | null>(null)

  const navigate = useNavigate()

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
      const response = await fetch("/api/users/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: username,
          password: password,
        }),
      })

      const data = await response.json()
      if (!response.ok) {
        return setErrors(data.error?.message ?? "Something went wrong")
      }
      navigate("/", { replace: true })
      toast.success(
        "Account created. You can log in once an admin approves it."
      )
    } catch (error) {
      console.error(error)
      toast.error(`Couldn't reach the server. Try again.`)
    }
  }

  return (
    <div className="flex min-h-svh items-start justify-center bg-background px-4 pt-[18vh]">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-tight">
            Create an account
          </h1>
          <p className="text-sm text-muted-foreground">
            An admin approves new accounts before you can log in.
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
              <FieldDescription className="text-[13px]">
                4 to 50 characters.
              </FieldDescription>
            </Field>
            <Field>
              <FieldLabel htmlFor="password">Password</FieldLabel>
              <Input
                id="password"
                type="password"
                autoComplete="new-password"
                onChange={handlePasswordChange}
                required
              />
              <FieldDescription className="text-[13px]">
                At least 8 characters.
              </FieldDescription>
            </Field>
            <Button type="submit" className="w-full">
              Sign up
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

        <p className="mt-2 text-center text-[13px] text-muted-foreground">
          Already have an account?{" "}
          <Link
            to="/"
            className="font-medium text-foreground underline-offset-4 hover:underline"
          >
            Log in
          </Link>
        </p>
      </div>
    </div>
  )
}
