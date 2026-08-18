"use client"

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  type ReactNode,
} from "react"
import { useRouter } from "next/navigation"
import { auth } from "@/lib/api"
import type { UserResponse } from "@/types/api"

interface AuthContextValue {
  user: UserResponse | null
  loading: boolean
  networkError: boolean
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [networkError, setNetworkError] = useState(false)
  const router = useRouter()

  useEffect(() => {
    auth
      .me()
      .then(setUser)
      .catch((err) => {
        if (err instanceof Error && err.message === "Unauthorized") {
          setUser(null)
        } else {
          setNetworkError(true)
        }
      })
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    if (!loading && !user && !networkError) {
      router.replace("/auth/login")
    }
  }, [loading, user, networkError, router])

  const logout = useCallback(async () => {
    try {
      await auth.logout()
    } catch {
    }
    setUser(null)
    window.location.href = "/auth/login"
  }, [])

  return (
    <AuthContext.Provider value={{ user, loading, networkError, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return ctx
}
