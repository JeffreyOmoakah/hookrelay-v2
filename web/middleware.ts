import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

/**
 * Middleware is intentionally relaxed because the session cookie is set by
 * the Go backend on a different domain (cross-origin). The Next.js server
 * cannot see cross-origin cookies, so auth guards live client-side in
 * lib/api.ts (401 → redirect to /auth/login).
 */
export function middleware(_request: NextRequest) {
  return NextResponse.next()
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\..*$).*)",
  ],
}
