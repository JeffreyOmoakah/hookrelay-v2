# HookRelay — Security & Frontend Flow Audit PRD
**Version:** 1.0  
**Date:** 2026-07-23  
**Scope:** Security vulnerabilities, frontend UX/auth flow issues, backend consistency gaps  
**Priority:** Critical security issues first, then high-impact UX fixes

---

## 1. Executive Summary

This PRD documents security vulnerabilities, frontend flow issues, and backend inconsistencies discovered during a comprehensive audit of the HookRelay codebase. Issues are categorized by severity and impact, with a phased implementation plan.

**Key findings:**
- **8 Critical/High security vulnerabilities** including IDOR (Insecure Direct Object Reference) flaws that allow any authenticated user to access/delete other users' data
- **No rate limiting** anywhere in the application, enabling brute-force and DoS attacks
- **SSRF vulnerabilities** in replay/scenario endpoints that could target internal services
- **Frontend auth flow bugs** including broken logout, SSE infinite loops on expired sessions, and silent error swallowing
- **Missing error handling** across 10+ pages showing empty states instead of error messages
- **No CSRF protection** visible (relies entirely on backend cookie configuration)

---

## 2. Security Issues

### 2.1 Critical — IDOR Vulnerabilities (Data Access Control)

**Issue:** Multiple endpoints lack ownership verification, allowing any authenticated user to access, modify, or delete other users' resources by guessing/knowing UUIDs.

**Affected endpoints:**

| Endpoint | Handler | Issue |
|---|---|---|
| `GET /api/v1/events/{id}` | `eventHandler.Get` | No user ID filter — any user can read any event |
| `GET /api/v1/events/{id}/replays` | `replayHandler.ListByEvent` | No ownership check — any user can list replays |
| `POST /api/v1/events/{id}/replay` | `replayHandler.Enqueue` | No ownership check — any user can replay any event |
| `POST /api/v1/scenarios` | `scenarioHandler.Create` | Doesn't verify user owns the `endpoint_id` |
| `DELETE /api/v1/scenarios/{id}` | `scenarioHandler.Delete` | Doesn't verify user owns the parent endpoint |
| `POST /api/v1/scenarios/{id}/run` | `scenarioHandler.Run` | No ownership verification |
| `POST /api/v1/endpoints/{id}/run-all` | `scenarioHandler.RunAll` | No ownership verification |
| `GET /api/v1/endpoints/{id}/stream` | `sseHandler.Stream` | No ownership check — any user can subscribe to any endpoint's SSE stream |

**Contrast with properly secured routes:**
- `eventHandler.ListByEndpoint` correctly calls `repo.GetEndpointByIDAndUserID` to verify ownership
- `scenarioHandler.ListByEndpoint` correctly verifies ownership
- `endpointHandler.Delete` passes `user.ID` and uses `DeleteEndpoint(endpointID, userID)`

**Fix required:**
- Add ownership verification to all 8 endpoints
- For event/replay endpoints: verify the event belongs to an endpoint owned by the user
- For scenario endpoints: verify the scenario's parent endpoint is owned by the user
- Return `404 Not Found` (not `403 Forbidden`) to avoid leaking resource existence

**Files to modify:**
- `internal/event/handler.go` — `Get` method
- `internal/replay/handler.go` — `ListByEvent`, `Enqueue` methods
- `internal/scenario/handler.go` — `Create`, `Delete`, `Run` methods
- `internal/sse/handler.go` — `Stream` method
- Corresponding service files to add ownership-checking queries

**Testing:**
- Write integration tests that create resources as User A, then attempt access/modification as User B
- Verify all 8 endpoints return 404 for unauthorized access

---

### 2.2 Critical — No Rate Limiting

**Issue:** Zero rate limiting across the entire application. No per-IP, per-user, or per-endpoint throttling.

**Specific risks:**

| Risk | Endpoint | Impact |
|---|---|---|
| **Brute-force login** | `POST /v1/auth/login` | Unlimited password guesses, no account lockout |
| **Webhook spam** | `POST /hooks/{slug}` | Exhaust monthly quota, consume server resources |
| **Tunnel connection spam** | `GET /api/v1/tunnels/connect` | Exhaust server memory with unlimited WebSocket connections |
| **Replay abuse** | `POST /api/v1/events/{id}/replay` | Make unlimited outbound HTTP requests to target URLs |
| **Scenario run abuse** | `POST /api/v1/scenarios/{id}/run` | Same as replay |
| **API enumeration** | All `/api/v1/*` endpoints | Brute-force UUIDs, enumerate resources |

**Fix required:**
- Add rate limiting middleware (recommend `go-chi/chi` middleware or `golang.org/x/time/rate`)
- Implement tiered limits:
  - **Global:** 1000 req/min per IP
  - **Auth endpoints:** 10 req/min per IP (brute-force protection)
  - **Webhook capture:** Per-endpoint monthly quota (already exists) + 100 req/min per endpoint
  - **Tunnel connections:** Max 10 concurrent WebSocket connections per user
  - **Replay/scenario runs:** 60 req/min per user
- Return `429 Too Many Requests` with `Retry-After` header when limit exceeded
- Store rate limit state in Redis for horizontal scaling

**Files to create:**
- `internal/ratelimit/middleware.go` — rate limiting middleware
- `internal/ratelimit/redis.go` — Redis-backed rate limiter

**Files to modify:**
- `cmd/server/api.go` — add rate limit middleware to router

**Testing:**
- Load test with `wrk` or `hey` to verify limits are enforced
- Verify legitimate users are not impacted under normal usage

---

### 2.3 High — SSRF in Replay/Scenario Endpoints

**Issue:** Replay and scenario endpoints make outbound HTTP requests to user-supplied `target_url` with no validation. An attacker could target internal services, cloud metadata endpoints, or private IPs.

**Affected endpoints:**
- `POST /api/v1/events/{id}/replay` — `target_url` field
- `POST /api/v1/scenarios/{id}/run` — `target_url` field
- `POST /api/v1/endpoints/{id}/run-all` — `target_url` field

**Attack vectors:**
```bash
# Cloud metadata (AWS/GCP/Azure)
target_url: "http://169.254.169.254/latest/meta-data/"

# Internal services
target_url: "http://localhost:6379/"  # Redis
target_url: "http://10.0.0.1:5432/"  # Internal DB

# File scheme (if not blocked)
target_url: "file:///etc/passwd"
```

**Fix required:**
- Validate `target_url` before making requests:
  - Must be `http://` or `https://` scheme
  - Must not resolve to private IP ranges (10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16, 169.254.0.0/16, 127.0.0.0/8)
  - Must not resolve to localhost
- Use a DNS resolver to check the hostname before connecting
- Block known cloud metadata IPs (169.254.169.254)
- Consider allowing users to whitelist specific internal URLs for advanced use cases

**Files to modify:**
- `internal/replay/service.go` — `runOne` function
- `internal/scenario/service.go` — `runOne` function
- Create `internal/pkg/url/validate.go` — URL validation utility

**Testing:**
- Unit tests for URL validation (private IPs, localhost, cloud metadata)
- Integration tests attempting SSRF attacks

---

### 2.4 High — WebSocket Accepts Any Origin

**Issue:** `tunnelHandler.Connect` uses `websocket.AcceptOptions{InsecureSkipVerify: true}`, which skips Origin header validation. Combined with API key auth, this is partially mitigated, but a malicious page could attempt to initiate a WebSocket connection using a leaked API key.

**File:** `internal/tunnel/handler.go:178-180`

**Fix required:**
- Set `InsecureSkipVerify: false` and configure `OriginPatterns` to allow only your frontend domain
- Alternatively, validate the Origin header manually before accepting the connection

**Code change:**
```go
wsConn, err := websocket.Accept(w, r, &websocket.AcceptOptions{
    OriginPatterns: []string{app.config.frontendURL},
})
```

**Testing:**
- Attempt WebSocket connection from a different origin — should be rejected
- Verify legitimate agent connections still work

---

### 2.5 High — Tunnel Proxy Completely Unauthenticated

**Issue:** `ALL /t/{slug}/*` has no authentication. Anyone who knows or guesses a tunnel slug can proxy arbitrary HTTP requests through it to the user's local machine.

**File:** `cmd/server/api.go:244`

**Mitigation (current):**
- Slug is a 12-char hex string (48 bits of entropy) — hard to guess but not impossible
- Tunnel slugs are not publicly listed

**Risk:**
- If a slug is leaked (e.g., in logs, browser history, shared URL), anyone can use it
- An attacker could scan for common slugs or brute-force short slugs

**Fix options:**
1. **Add optional tunnel authentication** — require a shared secret or API key in the request header
2. **Increase slug entropy** — use 24-char slugs (96 bits) instead of 12-char
3. **Add rate limiting** to `/t/{slug}/*` to prevent brute-force scanning
4. **Document the risk** — make it clear in docs that tunnel URLs are secret

**Recommendation:** Implement option 2 (increase entropy) + option 3 (rate limiting) as a defense-in-depth measure.

**Files to modify:**
- `internal/tunnel/service.go` — `slugGenerate` function (increase length)
- `cmd/server/api.go` — add rate limit middleware to tunnel proxy route

---

### 2.6 Medium — No Brute-Force Protection on Login

**Issue:** `/v1/auth/login` has no rate limiting, account lockout, or CAPTCHA. An attacker can try unlimited password guesses.

**File:** `internal/auth/handler.go` — `Login` method

**Fix required:**
- Implement per-IP rate limiting (10 req/min)
- Implement per-account lockout after 5 failed attempts (lock for 15 minutes)
- Store failed attempt count in Redis
- Return generic error message "invalid email or password" (already done) to avoid user enumeration

**Files to modify:**
- `internal/auth/service.go` — add lockout check before password verification
- `internal/auth/handler.go` — add rate limit middleware

---

### 2.7 Medium — WriteTimeout Disabled Server-Wide

**Issue:** `WriteTimeout: 0` is set to support SSE streams, but this disables write timeouts for ALL connections. A slow client could hold a connection open indefinitely (slowloris-style DoS).

**File:** `cmd/server/api.go:295`

**Fix required:**
- Set a reasonable `WriteTimeout` (e.g., 30s) for non-SSE routes
- SSE route is already outside the timeout middleware, so it's unaffected
- Alternatively, use separate servers for SSE and regular routes

**Code change:**
```go
srv := &http.Server{
    Addr:         app.config.addr,
    Handler:      h,
    ReadTimeout:  10 * time.Second,
    WriteTimeout: 30 * time.Second,  // Re-enable
    IdleTimeout:  time.Minute,
}
```

**Testing:**
- Verify SSE streams still work with write timeout enabled
- Load test to ensure no legitimate requests are impacted

---

### 2.8 Medium — Flutterwave Webhook Hash Comparison Not Constant-Time

**Issue:** `verifHash != s.cfg.FlwSecretHash` is a direct string comparison, theoretically vulnerable to timing attacks. Contrast with Polar's `hmac.Equal` which is constant-time.

**File:** `internal/billing/service.go` — `VerifyFlutterwaveWebhook` method

**Fix required:**
- Use `hmac.Equal` for constant-time comparison

**Code change:**
```go
if !hmac.Equal([]byte(verifHash), []byte(s.cfg.FlwSecretHash)) {
    return nil, fmt.Errorf("invalid webhook signature")
}
```

---

### 2.9 Low — Signup Doesn't Validate Email Format or Password Strength

**Issue:** Signup only checks `email != ""` and `password != ""`. No format validation, no minimum length, no complexity requirements.

**File:** `internal/auth/service.go` — `Register` method

**Fix required:**
- Validate email format (regex or `net/mail.ParseAddress`)
- Enforce minimum password length (8 characters)
- Optionally: require password complexity (uppercase, lowercase, number, special char)

**Testing:**
- Attempt signup with invalid email formats
- Attempt signup with short/weak passwords

---

### 2.10 Low — Hardcoded Vercel URL in CORS

**Issue:** `https://hookrelay-v2-blush.vercel.app` is hardcoded in CORS allowed origins. Should be in environment config for deployment flexibility.

**File:** `cmd/server/api.go:91`

**Fix required:**
- Move to `FRONTEND_URL` environment variable (already exists, just not used here)
- Remove hardcoded URL

---

## 3. Frontend Issues

### 3.1 Critical — Logout Bug (Stuck on Failed Logout)

**Issue:** If `DELETE /v1/auth/logout` returns 401 (already logged out) or 500 (backend down), the `await` throws and the subsequent `setUser(null)` and redirect never run. The user is stuck on the page with a now-invalid session.

**File:** `web/hooks/use-auth.tsx:42-46`

**Current code:**
```ts
const logout = useCallback(async () => {
  await auth.logout()
  setUser(null)
  window.location.href = "/auth/login"
}, [])
```

**Fix:**
```ts
const logout = useCallback(async () => {
  try {
    await auth.logout()
  } catch {
    // Ignore errors — we're logging out anyway
  }
  setUser(null)
  window.location.href = "/auth/login"
}, [])
```

**Testing:**
- Simulate backend failure during logout — should still redirect to login

---

### 3.2 Critical — SSE Infinite Loop on Expired Session

**Issue:** SSE stream (`lib/sse.ts`) never handles 401 responses. An expired session will produce an infinite reconnect loop against `/api/v1/endpoints/{id}/stream`, hammering the backend.

**File:** `web/lib/sse.ts:35-39`

**Current code:**
```ts
es.onerror = () => {
  console.warn("[sse] connection error, browser will reconnect")
  setConnected(false)
}
```

**Fix required:**
- Detect 401/403 responses and redirect to login
- Add a max reconnect attempts counter
- Stop reconnecting after 5 failed attempts

**Code change:**
```ts
let reconnectAttempts = 0
const MAX_RECONNECTS = 5

es.onerror = (e) => {
  reconnectAttempts++
  if (reconnectAttempts > MAX_RECONNECTS) {
    console.error("[sse] max reconnect attempts reached")
    es.close()
    window.location.href = "/auth/login"
    return
  }
  console.warn(`[sse] connection error, reconnecting (${reconnectAttempts}/${MAX_RECONNECTS})`)
  setConnected(false)
}
```

---

### 3.3 High — Network Error vs Auth Failure Indistinguishable

**Issue:** `auth.me()` failure in `AuthProvider` is silently caught and treated as "not logged in." Network errors (offline, DNS failure, backend down) are indistinguishable from "invalid session." A user with a valid session who loses connectivity will be redirected to login.

**File:** `web/hooks/use-auth.tsx:31-32`

**Current code:**
```ts
.catch(() => setUser(null))
```

**Fix required:**
- Check error type or message to differentiate network errors from 401s
- Only redirect to login on 401
- Show a "connection lost" banner on network errors

**Code change:**
```ts
.catch((err) => {
  if (err.message === "Unauthorized" || err.message === "invalid session") {
    setUser(null)
  } else {
    setNetworkError(true)
  }
})
```

---

### 3.4 High — Silent Error Swallowing (10+ Locations)

**Issue:** Multiple pages silently swallow errors with empty catch blocks, showing empty states instead of error messages. Users see "No endpoints yet" when the API actually failed.

**Affected pages:**
- `web/app/(app)/dashboard/page.tsx:48` — endpoint list fetch
- `web/hooks/use-events.ts:28` — initial event fetch
- `web/components/replay-panel.tsx:22` — replay list fetch
- `web/app/(app)/settings/billing/page.tsx:46` — endpoint count fetch
- `web/components/scenario-list.tsx:48, 68, 84, 96` — all operations

**Fix required:**
- Add error state to each page
- Show error message with retry button
- Example:
```ts
const [error, setError] = useState<string | null>(null)

try {
  const data = await api.endpoints.list()
  setEndpoints(data)
} catch (err) {
  setError(err instanceof Error ? err.message : "Failed to load endpoints")
}

// In JSX:
{error && (
  <div className="rounded-md border border-red-500/20 bg-red-500/10 p-4">
    <p className="text-sm text-red-400">{error}</p>
    <Button onClick={retry} variant="outline" size="sm" className="mt-2">
      Retry
    </Button>
  </div>
)}
```

---

### 3.5 High — No 404 Handling for Invalid Endpoint IDs

**Issue:** If a user navigates to `/endpoints/invalid-id`, the page fetches all endpoints and does `.find(e => e.id === endpointId)`. If no match, `endpoint = null` and the page renders with missing data. No 404 or "endpoint not found" message.

**File:** `web/app/(app)/endpoints/[id]/page.tsx`

**Fix required:**
- Check if `endpoint` is null after fetch
- Show "Endpoint not found" message with link back to dashboard
- Alternatively, fetch endpoint by ID directly (more efficient)

**Code change:**
```ts
if (!endpoint) {
  return (
    <div className="flex flex-col items-center justify-center h-full">
      <p className="text-lg font-semibold">Endpoint not found</p>
      <Link href="/dashboard">Go to dashboard</Link>
    </div>
  )
}
```

---

### 3.6 Medium — Docs "Back to app" Goes to Wrong Page

**Issue:** Docs layout "Back to app" button links to `/` (marketing landing) instead of `/dashboard`. Logged-in users reading docs land on the marketing homepage when they click "Back to app."

**File:** `web/app/(docs)/layout.tsx`

**Fix:**
```tsx
<Link href="/dashboard">Back to app</Link>
```

---

### 3.7 Medium — Duplicate Sidebar Items

**Issue:** Sidebar has both "Dashboard" and "Endpoints" pointing to `/dashboard`. Confusing UX — users expect "Endpoints" to be a dedicated list view.

**File:** `web/app/(app)/layout.tsx` — sidebar nav items

**Fix options:**
1. Remove "Endpoints" from sidebar (keep only "Dashboard")
2. Create a dedicated `/endpoints` page that lists all endpoints
3. Rename "Endpoints" to "All Endpoints" and point to `/endpoints`

**Recommendation:** Option 1 (remove duplicate) for now, create dedicated endpoints page later if needed.

---

### 3.8 Medium — No Success Feedback for Destructive Actions

**Issue:** When deleting endpoints, revoking API keys, or revoking tunnels, there is no "Deleted successfully" confirmation. The item just disappears from the list. Users may not realize the action succeeded.

**Fix required:**
- Add toast notifications for successful deletions/revocations
- Use a toast library (e.g., `sonner` or `react-hot-toast`)
- Example:
```ts
import { toast } from "sonner"

const handleDelete = async (id: string) => {
  await api.endpoints.delete(id)
  toast.success("Endpoint deleted")
  refetchEndpoints()
}
```

---

### 3.9 Medium — Inefficient Endpoint Fetching

**Issue:** Endpoint detail page fetches ALL endpoints and does `.find(e => e.id === endpointId)`. Wasteful — should fetch single endpoint by ID.

**File:** `web/app/(app)/endpoints/[id]/page.tsx`

**Current code:**
```ts
const endpoints = await api.endpoints.list()
const endpoint = endpoints.find(e => e.id === endpointId)
```

**Fix required:**
- Add `api.endpoints.get(id)` method
- Update backend to add `GET /api/v1/endpoints/{id}` endpoint
- Update frontend to use it

**Backend file to modify:**
- `internal/endpoint/handler.go` — add `Get` method
- `cmd/server/api.go` — add route

**Frontend file to modify:**
- `web/lib/api.ts` — add `get` method to `endpoints` namespace
- `web/app/(app)/endpoints/[id]/page.tsx` — use `api.endpoints.get(id)`

---

### 3.10 Medium — No URL Validation on Target URL Fields

**Issue:** Target URLs for replays and scenario runs are only checked for non-empty. No URL format validation. Users could enter `javascript:alert(1)` or malformed strings.

**Affected components:**
- `web/app/(app)/endpoints/[id]/page.tsx` — replay target URL
- `web/components/scenario-list.tsx` — scenario run target URL

**Fix required:**
- Validate URL format using `new URL()` constructor
- Show error message if invalid
- Example:
```ts
const validateUrl = (url: string): boolean => {
  try {
    new URL(url)
    return true
  } catch {
    return false
  }
}

if (!validateUrl(targetUrl)) {
  setError("Invalid URL format")
  return
}
```

---

### 3.11 Low — No "Already Logged In" Check on Auth Pages

**Issue:** An authenticated user visiting `/auth/login` sees the login form. There is no redirect to `/dashboard`. The `AuthProvider` is only mounted under `(app)/`, so `/auth/login` has no auth check.

**Fix required:**
- Add a lightweight auth check on `/auth/login` and `/auth/register`
- If already logged in, redirect to `/dashboard`

**Code change:**
```tsx
// In /auth/login/page.tsx
useEffect(() => {
  auth.me().then(() => router.replace("/dashboard")).catch(() => {})
}, [])
```

---

### 3.12 Low — ScenarioList Returns Null During Loading

**Issue:** `ScenarioList` component returns `null` during loading, causing the entire scenarios section to disappear briefly. Should show a skeleton or spinner.

**File:** `web/components/scenario-list.tsx`

**Fix:**
```tsx
if (loading) {
  return (
    <div className="flex items-center justify-center py-8">
      <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
    </div>
  )
}
```

---

### 3.13 Low — Billing Upgrade Silently Fails

**Issue:** Billing upgrade catch block is empty with comment "backend not built yet." If checkout fails, the user sees the button re-enable with no explanation.

**File:** `web/app/(app)/settings/billing/page.tsx`

**Fix:**
```ts
catch (err) {
  setError(err instanceof Error ? err.message : "Failed to create checkout session")
}
```

---

### 3.14 Low — No Global Error Boundary

**Issue:** Unhandled React errors show the default Next.js error page. An `error-boundary.tsx` component exists but is never imported or used.

**Fix required:**
- Import and use `error-boundary.tsx` in `app/(app)/layout.tsx`
- Or use Next.js `error.tsx` (already exists at `app/(app)/error.tsx`)

**File to modify:**
- `web/app/(app)/layout.tsx` — wrap children in `<ErrorBoundary>`

---

### 3.15 Low — SWR in package.json but Not Used

**Issue:** `swr` is listed in `package.json` but not imported anywhere. All data fetching uses raw `fetch` via `lib/api.ts` and local `useState`/`useEffect`.

**Recommendation:**
- Either remove `swr` from `package.json` to reduce bundle size
- Or migrate data fetching to SWR for caching, revalidation, and deduplication

**Decision needed:** Keep SWR and use it, or remove it?

---

### 3.16 Low — Hardcoded Domain in 5 Files

**Issue:** We just replaced `tunnel.hookrelay.dev` with `hookrelay-v2.onrender.com` as hardcoded strings. If you ever change your backend domain, you'd have to update all 5 files again.

**Files affected:**
- `web/components/tunnel-card.tsx`
- `web/components/reserve-slug-modal.tsx`
- `web/app/(docs)/docs/tunnels/page.tsx`
- `web/app/(docs)/docs/tunnels/api/page.tsx`
- `web/app/(docs)/docs/tunnels/quickstart/page.tsx`

**Fix:**
- Use `NEXT_PUBLIC_API_URL` environment variable
- Create a helper function `getTunnelUrl(slug: string)` in `lib/api.ts`

**Code change:**
```ts
// lib/api.ts
export const getTunnelUrl = (slug: string) => {
  const base = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080"
  return `${base}/t/${slug}`
}
```

---

## 4. Backend Consistency Issues

### 4.1 Inconsistent Error Response Format

**Issue:** Errors use plain text (`http.Error`), successes use JSON (`pkgjson.Write`). Frontend must parse error responses differently.

**Example:**
```
// Error response
Content-Type: text/plain; charset=utf-8
invalid email or password

// Success response
Content-Type: application/json
{"id": "abc123", "name": "My Endpoint"}
```

**Fix required:**
- Standardize on JSON error responses
- Create a helper function `pkgjson.Error(w, statusCode, message)`
- Update all handlers to use it

**Code change:**
```go
// internal/pkg/json/json.go
func Error(w http.ResponseWriter, statusCode int, message string) {
  Write(w, statusCode, map[string]string{"error": message})
}

// Usage in handlers
pkgjson.Error(w, http.StatusBadRequest, "invalid request body")
```

---

### 4.2 Billing HTTP Client Has No Timeout

**Issue:** `billingService.CreatePolarCheckout` and `CreateFlutterwaveCheckout` use `http.DefaultClient` which has no timeout. If the payment provider is slow, this could tie up goroutines indefinitely.

**File:** `internal/billing/service.go`

**Fix:**
```go
client := &http.Client{Timeout: 10 * time.Second}
resp, err := client.Post(...)
```

---

## 5. Phased Implementation Plan

### Phase 1 — Critical Security (Week 1)

**Goal:** Fix IDOR vulnerabilities and add rate limiting.

**Tasks:**
1. Add ownership verification to all 8 IDOR-affected endpoints
2. Add rate limiting middleware
3. Implement brute-force protection on login
4. Write integration tests for all fixes

**Exit criteria:**
- All IDOR vulnerabilities fixed and tested
- Rate limiting enforced on all public endpoints
- Brute-force login protection in place

---

### Phase 2 — High-Priority Security (Week 2)

**Goal:** Fix SSRF, WebSocket origin validation, and tunnel proxy authentication.

**Tasks:**
1. Add URL validation to replay/scenario endpoints
2. Fix WebSocket origin validation
3. Increase tunnel slug entropy + add rate limiting
4. Write integration tests

**Exit criteria:**
- SSRF attacks blocked
- WebSocket connections only accepted from allowed origins
- Tunnel slugs are harder to guess/brute-force

---

### Phase 3 — Frontend Auth Flow Fixes (Week 3)

**Goal:** Fix logout bug, SSE infinite loop, and network error handling.

**Tasks:**
1. Fix logout to always redirect
2. Add SSE 401 handling + max reconnect attempts
3. Differentiate network errors from auth failures
4. Add error boundaries

**Exit criteria:**
- Logout works even if backend fails
- SSE stops reconnecting after 5 attempts
- Network errors show "connection lost" instead of redirecting to login

---

### Phase 4 — Frontend Error Handling (Week 4)

**Goal:** Fix silent error swallowing and add proper error states.

**Tasks:**
1. Add error states to all pages with empty catch blocks
2. Add retry buttons
3. Add toast notifications for successful actions
4. Fix endpoint detail 404 handling

**Exit criteria:**
- All pages show error messages instead of empty states
- Users can retry failed operations
- Destructive actions show success toasts

---

### Phase 5 — Frontend UX Improvements (Week 5)

**Goal:** Fix navigation issues, validation, and efficiency.

**Tasks:**
1. Fix docs "Back to app" link
2. Remove duplicate sidebar items
3. Add URL validation to target URL fields
4. Optimize endpoint fetching (single-item GET)
5. Make domain configurable via env var

**Exit criteria:**
- Navigation flows are intuitive
- Target URLs are validated
- Endpoint detail page is efficient

---

### Phase 6 — Backend Consistency (Week 6)

**Goal:** Standardize error responses and fix billing client timeout.

**Tasks:**
1. Create JSON error response helper
2. Update all handlers to use it
3. Add timeout to billing HTTP client
4. Update frontend to parse JSON errors

**Exit criteria:**
- All errors are JSON-formatted
- Billing client has timeout

---

## 6. Testing Strategy

### Security Testing
- **IDOR:** Create resources as User A, attempt access as User B
- **Rate limiting:** Load test with `wrk` or `hey`
- **SSRF:** Attempt requests to private IPs, cloud metadata
- **Brute-force:** Attempt 20+ failed logins, verify lockout

### Frontend Testing
- **Logout:** Simulate backend failure, verify redirect
- **SSE:** Expire session, verify no infinite loop
- **Network errors:** Disconnect internet, verify error message
- **Error states:** Mock API failures, verify error messages shown

### Integration Testing
- End-to-end flow: login → create endpoint → capture webhook → replay → view events
- Tunnel flow: login → create tunnel → proxy request → verify response

---

## 7. Success Metrics

- **Security:** Zero IDOR vulnerabilities, rate limiting enforced, SSRF blocked
- **Frontend:** All pages show error messages, no silent failures, intuitive navigation
- **Backend:** Consistent error format, all HTTP clients have timeouts
- **User experience:** Users can recover from errors, destructive actions have confirmation, success is visible

---

## 8. Appendix — File Reference

### Security-Critical Files
- `internal/event/handler.go` — IDOR fixes
- `internal/replay/handler.go` — IDOR + SSRF fixes
- `internal/scenario/handler.go` — IDOR + SSRF fixes
- `internal/sse/handler.go` — IDOR fix
- `internal/tunnel/handler.go` — WebSocket origin fix
- `internal/auth/handler.go` — Brute-force protection
- `internal/billing/service.go` — HTTP client timeout
- `cmd/server/api.go` — Rate limiting middleware

### Frontend-Critical Files
- `web/hooks/use-auth.tsx` — Logout bug, network error handling
- `web/lib/sse.ts` — SSE 401 handling
- `web/app/(app)/dashboard/page.tsx` — Error state
- `web/app/(app)/endpoints/[id]/page.tsx` — 404 handling, URL validation
- `web/components/scenario-list.tsx` — Error states, loading state
- `web/app/(docs)/layout.tsx` — "Back to app" link
- `web/app/(app)/layout.tsx` — Sidebar nav, error boundary

---

**End of PRD**
