import { useState } from "react"
import Dashboard from "./components/Dashboard.tsx"
import LoginForm from "./components/login-form.tsx"
import { Route, Routes } from "react-router"
import Approvals from "./components/Approvals.tsx"
import Layout from "./components/Layout.tsx"

export function App() {
  const storedToken = localStorage.getItem("token")
  const [token, setToken] = useState<string | null>(storedToken)

  return !token ? (
    <LoginForm setToken={setToken} />
  ) : (
    <Layout token={token} setToken={setToken}>
      <Routes>
        <Route path="/" element={<Dashboard token={token} />} />
        <Route path="/approvals" element={<Approvals token={token} />} />
      </Routes>
    </Layout>
  )
}

export default App
