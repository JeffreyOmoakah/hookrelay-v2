"use client"

import { useEffect, useState, useCallback } from "react"
import { auth } from "@/lib/api"
import type { UserResponse } from "@/types/api"

export function useAuth() {
  const [user, setUser] = useState<UserResponse | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    auth
      .me()
      .then(setUser)
      .catch(() => setUser(null))
      .finally(() => setLoading(false))
  }, [])

  const logout = useCallback(async () => {
    await auth.logout()
    window.location.href = "/auth/login"
  }, [])

  return { user, loading, logout }
}
