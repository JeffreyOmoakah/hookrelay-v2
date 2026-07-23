# HookRelay — Frontend PRD
**Version:** 1.0  
**Stack:** Next.js 14 (App Router) · TypeScript · Tailwind CSS · shadcn/ui · Recharts  
**Repo location:** `web/` inside the monorepo  
**Backend:** Go API at `localhost:8080` (dev) / `api.hookrelay.dev` (prod)

---

## 1. Design Direction

**Aesthetic:** Dark, precision-engineered developer tool. Think terminal meets SaaS dashboard — not startup marketing fluff.

- **Background:** `#0a0a0a` near-black base. Cards at `#111111`. Borders at `#1f1f1f`.
- **Accent:** Electric green `#22c55e` for active states, success, live indicators. Not used decoratively — only for meaning.
- **Danger:** `#ef4444` for errors, failed replays.
- **Warning:** `#f59e0b` for pending states.
- **Text:** `#fafafa` primary, `#a1a1aa` muted, `#52525b` placeholder.
- **Font:** `Geist Mono` for code/slugs/payloads. `Geist Sans` for UI text. Both from Vercel — free, sharp, made for dev tools.
- **Motion:** Subtle. Entry animations on cards (fade + translate-y). SSE events slide in from top of list. No bounce, no spring, no celebration confetti. Devs find that condescending.

Reference aesthetic: OutRay dashboard (dark, dense, informational) for the app. OutBey landing (dark hero, terminal demo, feature strips) for the marketing page.

---

## 2. Repo Structure

```
web/
├── app/
│   ├── (marketing)/           ← public, no auth
│   │   ├── page.tsx           ← landing page
│   │   ├── pricing/
│   │   │   └── page.tsx
│   │   └── layout.tsx
│   ├── (app)/                 ← protected, session auth
│   │   ├── dashboard/
│   │   │   └── page.tsx       ← endpoint list
│   │   ├── endpoints/
│   │   │   └── [id]/
│   │   │       └── page.tsx   ← live event feed
│   │   ├── events/
│   │   │   └── [id]/
│   │   │       └── page.tsx   ← event detail + replay
│   │   ├── tunnels/
│   │   │   └── page.tsx       ← tunnel management
│   │   ├── settings/
│   │   │   ├── keys/
│   │   │   │   └── page.tsx   ← API key management
│   │   │   └── billing/
│   │   │       └── page.tsx   ← plan + upgrade
│   │   └── layout.tsx         ← sidebar + nav shell
│   ├── auth/
│   │   ├── login/
│   │   │   └── page.tsx
│   │   └── register/
│   │       └── page.tsx
│   └── layout.tsx             ← root layout, fonts, providers
├── components/
│   ├── ui/                    ← shadcn primitives
│   ├── endpoint-card.tsx
│   ├── event-feed.tsx         ← SSE-connected live list
│   ├── event-row.tsx
│   ├── payload-editor.tsx     ← JSON editor for mutation
│   ├── replay-panel.tsx
│   ├── scenario-list.tsx
│   ├── status-badge.tsx
│   ├── copy-button.tsx
│   ├── tunnel-status-badge.tsx ← tunnel active/inactive indicator
│   ├── tunnel-card.tsx         ← tunnel list card
│   ├── cli-instructions.tsx    ← CLI setup panel
│   └── reserve-slug-modal.tsx  ← custom slug reservation modal
├── lib/
│   ├── api.ts                 ← typed fetch wrapper for all Go API calls
│   ├── sse.ts                 ← EventSource hook
│   └── utils.ts
├── hooks/
│   ├── use-events.ts          ← SWR + SSE for live event feed
│   └── use-auth.ts
├── types/
│   └── api.ts                 ← TypeScript types mirroring Go response structs
├── middleware.ts               ← Next.js middleware — redirect to /auth/login if no session
├── next.config.ts
└── package.json
```

---

## 3. API Integration Layer — `lib/api.ts`

Single typed wrapper for every Go backend call. No raw `fetch` anywhere outside this file.

```typescript
const BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080"

async function request<T>(
  path: string,
  options?: RequestInit
): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    ...options,
    credentials: "include", // always send session cookie
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
  })

  if (res.status === 401) {
    // Redirect to login — session expired
    window.location.href = "/auth/login"
    throw new Error("Unauthorized")
  }

  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error(body.error ?? `Request failed: ${res.status}`)
  }

  if (res.status === 204) return undefined as T
  return res.json()
}

// Auth
export const auth = {
  register: (body: RegisterRequest) =>
    request<UserResponse>("/auth/register", { method: "POST", body: JSON.stringify(body) }),
  login: (body: LoginRequest) =>
    request<UserResponse>("/auth/login", { method: "POST", body: JSON.stringify(body) }),
  logout: () =>
    request<void>("/auth/logout", { method: "POST" }),
  me: () =>
    request<UserResponse>("/auth/me"),
}

// Endpoints
export const endpoints = {
  list: () =>
    request<EndpointResponse[]>("/api/v1/endpoints"),
  create: (body: CreateEndpointRequest) =>
    request<EndpointResponse>("/api/v1/endpoints", { method: "POST", body: JSON.stringify(body) }),
  delete: (id: string) =>
    request<void>(`/api/v1/endpoints/${id}`, { method: "DELETE" }),
}

// Events
export const events = {
  list: (endpointId: string, limit = 50, offset = 0) =>
    request<EventResponse[]>(
      `/api/v1/endpoints/${endpointId}/events?limit=${limit}&offset=${offset}`
    ),
  get: (id: string) =>
    request<EventResponse>(`/api/v1/events/${id}`),
}

// Replays
export const replays = {
  enqueue: (eventId: string, body: ReplayRequest) =>
    request<ReplayResponse>(`/api/v1/events/${eventId}/replay`, {
      method: "POST",
      body: JSON.stringify(body),
    }),
  list: (eventId: string) =>
    request<ReplayResponse[]>(`/api/v1/events/${eventId}/replays`),
}

// Scenarios
export const scenarios = {
  create: (body: CreateScenarioRequest) =>
    request<ScenarioResponse>("/api/v1/scenarios", { method: "POST", body: JSON.stringify(body) }),
  list: (endpointId: string) =>
    request<ScenarioResponse[]>(`/api/v1/endpoints/${endpointId}/scenarios`),
  run: (id: string, body: RunScenarioRequest) =>
    request<ScenarioRunResult>(`/api/v1/scenarios/${id}/run`, {
      method: "POST",
      body: JSON.stringify(body),
    }),
  runAll: (endpointId: string, body: RunScenarioRequest, apiKey?: string) =>
    request<BulkRunResult>(`/api/v1/endpoints/${endpointId}/run-all`, {
      method: "POST",
      body: JSON.stringify(body),
      headers: apiKey ? { Authorization: `Bearer ${apiKey}` } : undefined,
    }),
  delete: (id: string) =>
    request<void>(`/api/v1/scenarios/${id}`, { method: "DELETE" }),
}

// API Keys
export const apiKeys = {
  list: () =>
    request<APIKeyListItem[]>("/api/v1/keys"),
  create: (body: CreateKeyRequest) =>
    request<CreateKeyResponse>("/api/v1/keys", { method: "POST", body: JSON.stringify(body) }),
  revoke: (id: string) =>
    request<void>(`/api/v1/keys/${id}`, { method: "DELETE" }),
}

// Billing
export const billing = {
  checkout: (plan: string) =>
    request<{ url: string }>(`/billing/checkout?plan=${plan}`),
}

// Tunnels
export const tunnels = {
  list: () =>
    request<TunnelResponse[]>("/api/v1/tunnels"),
  reserve: (body: ReserveSlugRequest) =>
    request<TunnelResponse>("/api/v1/tunnels/reserve", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  revoke: (id: string) =>
    request<void>(`/api/v1/tunnels/${id}`, { method: "DELETE" }),
}
```

---

## 4. SSE Hook — `lib/sse.ts`

Manages the `EventSource` connection to `GET /api/v1/endpoints/{id}/stream`. Reconnects automatically on drop.

```typescript
import { useEffect, useRef } from "react"

const BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080"

type SSEHandler = (data: unknown) => void

export function useSSE(
  endpointId: string | null,
  handlers: Record<string, SSEHandler>
) {
  const esRef = useRef<EventSource | null>(null)

  useEffect(() => {
    if (!endpointId) return

    const url = `${BASE}/api/v1/endpoints/${endpointId}/stream`
    const es = new EventSource(url, { withCredentials: true })
    esRef.current = es

    Object.entries(handlers).forEach(([event, handler]) => {
      es.addEventListener(event, (e: MessageEvent) => {
        try {
          handler(JSON.parse(e.data))
        } catch {
          console.error(`Failed to parse SSE event "${event}":`, e.data)
        }
      })
    })

    es.onerror = () => {
      // Browser handles reconnection automatically for EventSource
      // Log for visibility but don't crash
      console.warn("SSE connection error — browser will reconnect")
    }

    return () => {
      es.close()
      esRef.current = null
    }
  }, [endpointId])
}
```

Usage in `event-feed.tsx`:

```typescript
const [events, setEvents] = useState<EventResponse[]>(initialEvents)

useSSE(endpointId, {
  "webhook.captured": (data) => {
    setEvents(prev => [data as EventResponse, ...prev])
  },
  "replay.completed": (data) => {
    // Update replay status in-place if event detail is open
    updateReplayResult(data as ReplayResponse)
  },
})
```

---

## 5. TypeScript Types — `types/api.ts`

Mirror the Go response structs exactly. Update these whenever the backend changes a response shape.

```typescript
export interface UserResponse {
  id: string
  name: string
  email: string
  plan: "free" | "builder" | "team" | "pro"
  created_at: string
}

export interface EndpointResponse {
  id: string
  user_id: string
  slug: string
  name: string
  created_at: string
  updated_at: string
}

export interface EventResponse {
  id: string
  endpoint_id: string
  method: string
  headers: Record<string, string[]>
  body: Record<string, unknown> | null
  raw_body: string
  source_ip: string
  received_at: string
}

export interface ReplayResponse {
  id: string
  event_id: string
  target_url: string
  modified_body: Record<string, unknown> | null
  status: "pending" | "success" | "failed" | "timeout"
  status_code: number | null
  response_body: string | null
  duration_ms: number | null
  error: string | null
  created_at: string
  updated_at: string
}

export interface ScenarioResponse {
  id: string
  endpoint_id: string
  name: string
  description: string
  payload: Record<string, unknown>
  headers: Record<string, string>
  created_at: string
  updated_at: string
}

export interface ScenarioRunResult {
  scenario_id: string
  name: string
  status_code: number
  duration_ms: number
  passed: boolean
  error?: string
}

export interface BulkRunResult {
  run_id: string
  endpoint_id: string
  target_url: string
  started_at: string
  completed_at: string
  summary: { total: number; passed: number; failed: number }
  results: ScenarioRunResult[]
}

export interface APIKeyListItem {
  id: string
  name: string
  prefix: string
  last_used: string | null
  created_at: string
}

export interface CreateKeyResponse extends APIKeyListItem {
  key: string  // raw key — shown once, never returned again
}

export interface TunnelResponse {
  id: string
  user_id: string
  slug: string
  custom: boolean
  status: "active" | "inactive"
  local_port_hint: number | null
  last_connected_at: string | null
  last_disconnected_at: string | null
  created_at: string
  updated_at: string
}

export interface ReserveSlugRequest {
  slug?: string
}

// Request types
export interface RegisterRequest { name: string; email: string; password: string }
export interface LoginRequest    { email: string; password: string }
export interface CreateEndpointRequest { name: string }
export interface ReplayRequest   { target_url: string; modified_body?: Record<string, unknown> }
export interface CreateScenarioRequest {
  endpoint_id: string
  name: string
  description?: string
  payload: Record<string, unknown>
  headers?: Record<string, string>
}
export interface RunScenarioRequest { target_url: string }
export interface CreateKeyRequest   { name: string }
```

---

## 6. Pages

---

### 6.1 Landing Page — `app/(marketing)/page.tsx`

Inspired by OutBey. Dark, terminal-forward, feature strips.

**Section 1 — Hero**
- Full viewport height
- Headline: `"Test webhooks without losing your mind"` — large, white, sharp
- Sub: `"Capture every incoming webhook. Replay it. Mutate it. Save it as a test scenario. Run your entire suite from CI."` — muted text, max-width 560px
- Two CTAs: `"Start for free"` (filled, green border) and `"View docs"` (ghost)
- Below CTAs: terminal window component showing:
  ```
  $ curl -X POST https://hookrelay.dev/hooks/abc123xyz \
    -d '{"type":"payment.failed","amount":5000}'
  
  ✓ Captured  payment.failed  [142ms]  POST /hooks/abc123xyz
  ```
  Monospace font, dark terminal bg, subtle green cursor blink, typewriter animation on load
- Background: near-black with faint grid pattern overlay (`background-image: radial-gradient`)

**Section 2 — Four feature cards (horizontal grid)**
- `Capture` — any webhook, any source, instant URL
- `Replay` — original or mutated payload, to any target
- `Scenarios` — save edge cases, run suites from CI
- `Tunnel` — expose local services to the internet, instant public URL

Each card: icon top-left, title, one-line description, small code snippet showing the CLI curl command. Dark card, `#1f1f1f` border. Tunnel card uses orange accent to differentiate from existing green/cyan/violet.

**Section 3 — CI integration strip**
Full-width dark section. Left: copy explaining the bulk run API. Right: code block:
```bash
curl -X POST https://hookrelay.dev/api/v1/endpoints/abc123/run-all \
  -H "Authorization: Bearer hr_live_..." \
  -d '{"target_url": "https://staging.myapp.com/webhooks"}'
```
Response JSON shown below it with syntax highlighting — `total: 8, passed: 7, failed: 1`.

**Section 4 — Pricing table**

| Free | Builder $19/mo | Team $79/mo |
|---|---|---|
| 1 endpoint | 5 endpoints | Unlimited |
| 7-day history | 30-day history | 90-day history |
| 500 events/mo | 10k events/mo | 100k events/mo |

Each tier a card. Current plan highlighted. CTA per card links to Stripe Checkout.

**Section 5 — Footer**
Minimal. Logo left. Links: Docs, GitHub, Pricing. `© 2025 HookRelay`.

---

### 6.2 Auth Pages — `app/auth/login` + `app/auth/register`

- Centered card, dark background, `#111111` card
- Logo + product name above form
- `register`: Name, Email, Password fields
- `login`: Email, Password fields
- Validation inline — red border + error text on blur
- Submit calls `auth.login()` or `auth.register()` from `lib/api.ts`
- On success: `router.push("/dashboard")`
- On error: show `error` field from API response below form

---

### 6.3 Dashboard — `app/(app)/dashboard/page.tsx`

Entry point after login. Shows all user endpoints.

**Layout:** App shell with sidebar (see Section 7). Main content area.

**Header:** `"Your Endpoints"` + `"New Endpoint"` button top-right (opens inline modal — name field only, submit calls `endpoints.create()`).

**Endpoint cards grid (2-col on desktop, 1-col mobile):**

Each card shows:
- Endpoint name (bold)
- Capture URL: `hookrelay.dev/hooks/{slug}` — monospace, copy button inline
- Event count badge + last received timestamp
- `"View Events"` button → `/endpoints/{id}`
- Three-dot menu → Rename / Delete

**Empty state:** When no endpoints exist — centered illustration (simple SVG webhook icon), headline `"No endpoints yet"`, `"Create your first endpoint"` button.

---

### 6.4 Endpoint View — `app/(app)/endpoints/[id]/page.tsx`

The most important page. This is where the product lives.

**Two-panel layout:**

Left panel (40%) — Live event feed:
- `"Live"` indicator top — green pulsing dot when SSE connected, grey when disconnected
- Endpoint URL displayed at top in monospace with copy button
- Event list — newest at top
- Each row: method badge (POST=blue, GET=grey), timestamp (relative: "2s ago"), source IP (muted), body preview (first 60 chars of raw_body truncated)
- Clicking a row selects it and loads the right panel
- New events from SSE slide in at top with a subtle fade animation
- Pagination: `"Load more"` button at bottom, calls `events.list()` with offset

Right panel (60%) — Event detail (default empty state: `"Select an event to inspect"`):

On event selected, shows `EventDetailPanel` component:
- Method + timestamp header
- Tab bar: `Payload` | `Headers` | `Replays`

**Payload tab:**
- JSON editor (use `@uiw/react-codemirror` with JSON mode) — pre-filled with parsed `body` or `raw_body`
- Editor is editable — user mutates the payload here before replay
- Below editor: `Target URL` input field (default empty, remembers last used via `localStorage`)
- `"Replay original"` button (ghost) + `"Replay modified"` button (filled green)
- Both call `replays.enqueue()` — `"Replay modified"` passes editor content as `modified_body`
- On enqueue: show inline pending indicator under the button
- SSE `replay.completed` event updates the indicator in-place to show status code + duration

**Headers tab:**
- Table: header name | value
- All headers from the captured event

**Replays tab:**
- List of all replays for this event
- Each row: target URL, status badge, status code, duration ms, timestamp
- `StatusBadge` component: green for success, red for failed, yellow for pending, grey for timeout

---

### 6.5 Scenarios — within Endpoint View

Below the event feed panel, collapsible section `"Test Scenarios"`:

- List of saved scenarios for this endpoint
- Each row: scenario name, `"Run"` button, `"Delete"` (icon)
- `"Run"` opens a small popover with a target URL input + confirm
- `"Save as scenario"` button appears in the Payload tab after any mutation — opens modal with Name + Description fields

`"Run All"` button at top of scenarios section:
- Opens modal: Target URL input
- On submit: calls `scenarios.runAll()`
- Shows results inline as each scenario completes — name, pass/fail badge, status code, duration
- Summary row at bottom: `7/8 passed`

---

### 6.6 Settings — API Keys — `app/(app)/settings/keys/page.tsx`

**Header:** `"API Keys"` + `"Create new key"` button

**Key creation modal:**
- Name input
- On submit: calls `apiKeys.create()`
- Response includes `key` field — display it in a `"Copy your key"` modal with a large monospace display and copy button
- Warning text: `"This key will only be shown once. Copy it now."` — amber background
- Dismiss closes modal, key is gone from UI

**Keys table:**
Columns: Name | Prefix | Last used | Created | Actions

- Prefix shown as `hr_live_ab12cd34...` — muted
- Last used: relative timestamp or `"Never"`
- Actions: `"Revoke"` button → confirmation popover → calls `apiKeys.revoke()`

**CI usage snippet below table:**
```bash
curl -X POST https://hookrelay.dev/api/v1/endpoints/{id}/run-all \
  -H "Authorization: Bearer <your-key>" \
  -d '{"target_url": "https://staging.myapp.com"}'
```
Dark code block, copy button.

---

### 6.7 Settings — Billing — `app/(app)/settings/billing/page.tsx`

**Current plan card:**
- Shows plan name, limits (endpoints used / max, events this month / max, retention days)
- `"Upgrade"` button if on free/builder

**Pricing cards** (same as landing page but with current plan highlighted):
- `"Current plan"` label on active tier
- `"Upgrade"` CTA on higher tiers — calls `billing.checkout(plan)` → redirects to Stripe Checkout URL

---

### 6.8 Tunnels — `app/(app)/tunnels/page.tsx`

Tunnel management page. Shows all tunnels (ephemeral and reserved) with connection status.

**Header:** `"Tunnels"` + icon + subtitle `"Expose local services to the internet"`

**Stats row (3 cards):**
- Active tunnels count (amber accent)
- Reserved slugs count
- Total tunnels count

**Upgrade prompt (free plan only):**
- Amber-bordered banner: `"Free plan: Ephemeral slugs only. Upgrade to reserve custom slugs."`
- Link to `/settings/billing`

**Reserve Custom Slug button (paid plan only):**
- Opens modal with slug input field
- Validates slug format (lowercase letters, numbers, hyphens only)
- Shows error if slug already taken or plan doesn't allow custom slugs
- Calls `tunnels.reserve()` on submit

**Tunnel list (grid layout, 2-col on desktop):**
Each tunnel card shows:
- Slug (monospace, bold)
- Custom badge (amber) if `custom: true`
- Status badge (amber pulsing dot for active, grey for inactive)
- Local port hint (e.g., `:3000`)
- Public tunnel URL: `tunnel.hookrelay.dev/t/{slug}` — monospace with copy button + external link icon
- Last connected timestamp (relative: "2m ago", "3h ago", etc.)
- Created timestamp
- Three-dot menu (reserved slugs only) → Revoke option with confirmation

**Empty state:**
- Centered icon (Network from lucide-react)
- Headline: `"No tunnels yet"`
- Subtitle: `"Use the CLI to create your first tunnel and expose a local service to the internet."`
- CLI instructions panel (see below)

**CLI instructions panel (sidebar on desktop, below list on mobile):**
Terminal-style panel with copy-able commands:
1. `"Install the CLI"` — `curl -fsSL https://hookrelay.dev/install.sh | sh`
2. `"Authenticate"` — `hookrelay login`
3. `"Start a tunnel"` — `hookrelay tunnel 3000`
4. `"Use a custom slug (paid plan)"` — `hookrelay tunnel 3000 --slug my-app`

Each command has a copy button. Footer note: `"Tip: Free plans get ephemeral slugs. Upgrade to reserve custom slugs that persist across disconnects."`

---

## 7. App Shell Layout — `app/(app)/layout.tsx`

Sidebar navigation. Collapsible on mobile.

**Sidebar (220px):**
```
[HookRelay logo + wordmark]

[Workspace selector — user name + plan badge]

Navigation:
  Overview / Dashboard
  Endpoints
  Tunnels
  ────────────
  Settings
    API Keys
    Billing
  ────────────

[User email + logout button]
[Plan badge: "Free Plan  0/1 Endpoints"]
```

Design reference: OutRay sidebar — dark `#0f0f0f`, active item has `#1f1f1f` background + left green border accent. Icons from `lucide-react`.

**Top bar (within content area):**
- Page title left
- User avatar + name right (dropdown: Settings, Logout)

**Auth guard:** `middleware.ts` reads session cookie — if absent, redirect to `/auth/login`. If session exists but user navigates to `/auth/login`, redirect to `/dashboard`.

---

## 8. Key Components

### `StatusBadge`
```typescript
// status: "pending" | "success" | "failed" | "timeout"
const colors = {
  pending: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
  success: "bg-green-500/10 text-green-400 border-green-500/20",
  failed:  "bg-red-500/10  text-red-400  border-red-500/20",
  timeout: "bg-zinc-500/10 text-zinc-400 border-zinc-500/20",
}
```

### `CopyButton`
Copies text to clipboard. Shows checkmark icon for 1.5s after copy. Used on slug URLs, API keys, code snippets everywhere.

### `PayloadEditor`
Wraps `@uiw/react-codemirror` with:
- JSON language mode
- Dark theme matching `#0a0a0a`
- Read-only prop for headers tab
- `onChange` callback for mutation before replay

### `LiveIndicator`
Green pulsing dot when SSE connected:
```css
@keyframes pulse {
  0%, 100% { opacity: 1; }
  50%       { opacity: 0.3; }
}
```
Grey static dot when disconnected.

### `MethodBadge`
```typescript
const colors = {
  POST:   "bg-blue-500/10  text-blue-400",
  GET:    "bg-zinc-500/10  text-zinc-400",
  PUT:    "bg-orange-500/10 text-orange-400",
  DELETE: "bg-red-500/10   text-red-400",
  PATCH:  "bg-purple-500/10 text-purple-400",
}
```

### `TunnelStatusBadge`
Shows tunnel connection status with pulsing animation for active tunnels.
```typescript
// status: "active" | "inactive"
const colors = {
  active:   "bg-amber-500/10 text-amber-400 border-amber-500/20",
  inactive: "bg-zinc-500/10  text-zinc-400  border-zinc-500/20",
}
```
Active status has a pulsing amber dot animation (using Tailwind's `animate-ping`).

### `TunnelCard`
Card component for tunnel list. Shows:
- Slug (monospace)
- Custom badge (amber) if reserved
- Status badge
- Local port hint
- Public tunnel URL with copy button
- Timestamps (last connected, created)
- Actions menu (revoke for custom slugs)

### `CLIInstructions`
Terminal-style panel with copy-able CLI commands for tunnel setup. Shows:
1. Install CLI command
2. Authenticate command
3. Start tunnel command
4. Custom slug command (paid plan)

Each command has a copy button. Styled like the terminal windows elsewhere in the app.

### `ReserveSlugModal`
Modal for reserving custom slugs. Includes:
- Slug input field with validation (lowercase letters, numbers, hyphens only)
- Preview of full URL: `tunnel.hookrelay.dev/t/{slug}`
- Error handling for duplicate slugs or plan restrictions
- Info note about slug persistence

---

## 9. Environment Variables

```env
# web/.env.local
NEXT_PUBLIC_API_URL=http://localhost:8080
```

```env
# web/.env.production
NEXT_PUBLIC_API_URL=https://api.hookrelay.dev
```

---

## 10. Dependencies

```json
{
  "dependencies": {
    "next": "14",
    "react": "^18",
    "react-dom": "^18",
    "typescript": "^5",
    "@uiw/react-codemirror": "^4",
    "@codemirror/lang-json": "^6",
    "lucide-react": "latest",
    "clsx": "^2",
    "tailwind-merge": "^2",
    "swr": "^2"
  },
  "devDependencies": {
    "tailwindcss": "^3",
    "autoprefixer": "^10",
    "@types/node": "^20",
    "@types/react": "^18"
  }
}
```

shadcn/ui components to install:
```bash
npx shadcn-ui@latest add button input dialog popover badge table card separator
```

---

## 11. Build Order

Build in this sequence — each step is independently testable:

1. `lib/api.ts` + `types/api.ts` — typed client layer first, before any UI
2. Auth pages (login + register) — unblock everything else
3. App shell layout + sidebar — gives you the frame
4. Dashboard + endpoint creation
5. Endpoint view — event feed + SSE connection
6. Event detail + payload editor + replay
7. Scenarios section
8. API key management page
9. Billing page
10. Tunnels page — tunnel management + CLI instructions
11. Landing page — last, when the product is real

---

## 12. CORS Note

The Go backend already has CORS configured for `http://localhost:3000`. Confirm `web/` runs on port 3000 (`next dev` default). In production, update the Go CORS config to include `https://hookrelay.dev`.
