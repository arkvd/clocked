import { useState } from "react"
import Dashboard from "./components/Dashboard.tsx"
import LoginForm from "./components/login-form.tsx"
import { Navigate, Route, Routes } from "react-router"
import Approvals from "./components/Approvals.tsx"
import Layout from "./components/Layout.tsx"
import { SignupForm } from "./components/signup-form.tsx"
import ShortcutSetup from "./components/SetupShortcut.tsx"

export function App() {
  const storedToken = localStorage.getItem("token")
  const [token, setToken] = useState<string | null>(storedToken)

  return !token ? (
    <Routes>
      <Route path="/" element={<LoginForm setToken={setToken} />} />
      <Route path="/signup" element={<SignupForm />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  ) : (
    <Layout token={token} setToken={setToken}>
      <Routes>
        <Route path="/" element={<Dashboard token={token} />} />
        <Route path="/approvals" element={<Approvals token={token} />} />
        <Route
          path="/setup-shortcut"
          element={<ShortcutSetup token={token} />}
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  )
}

export default App
