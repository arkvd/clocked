import { useState } from "react"
import Dashboard from "./components/Dashboard.tsx"
import LoginForm from "./components/login-form.tsx"

export function App() {
  const storedToken = localStorage.getItem("token")
  const [token, setToken] = useState<string | null>(storedToken)

  return !token ? (
    <LoginForm setToken={setToken} />
  ) : (
    <Dashboard token={token} setToken={setToken} />
  )
}

export default App
