import type {
  UserResponse,
  RegisterRequest,
  LoginRequest,
  EndpointResponse,
  CreateEndpointRequest,
  EventResponse,
  ReplayResponse,
  ReplayRequest,
  ScenarioResponse,
  CreateScenarioRequest,
  RunScenarioRequest,
  ScenarioRunResult,
  BulkRunResult,
  APIKeyListItem,
  CreateKeyResponse,
  CreateKeyRequest,
  TunnelResponse,
  ReserveSlugRequest,
} from "@/types/api"

const API_PROXY = "/api/proxy"

async function request<T>(
  path: string,
  options?: RequestInit
): Promise<T> {
  const hasBody = options?.body != null
  const res = await fetch(`${API_PROXY}${path}`, {
    ...options,
    credentials: "include",
    headers: {
      ...(hasBody ? { "Content-Type": "application/json" } : {}),
      ...options?.headers,
    },
  })

  if (res.status === 401) {
    if (!path.startsWith("/v1/auth") && path !== "/api/v1/me") {
      window.location.href = "/auth/login"
    }
    throw new Error("Unauthorized")
  }

  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error(body.error ?? `Request failed: ${res.status}`)
  }

  if (res.status === 204) return undefined as T
  return res.json()
}

// Auth — backend routes: /v1/auth/signup, /v1/auth/login, /v1/auth/logout, /api/v1/me
export const auth = {
  register: (body: RegisterRequest) =>
    request<UserResponse>("/v1/auth/signup", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  login: (body: LoginRequest) =>
    request<{ message: string }>("/v1/auth/login", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  logout: () =>
    request<void>("/v1/auth/logout", { method: "DELETE" }),
  me: () => request<UserResponse>("/api/v1/me"),
}

// Endpoints
export const endpoints = {
  list: () => request<EndpointResponse[]>("/api/v1/endpoints"),
  get: (id: string) => request<EndpointResponse>(`/api/v1/endpoints/${id}`),
  create: (body: CreateEndpointRequest) =>
    request<EndpointResponse>("/api/v1/endpoints", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  delete: (id: string) =>
    request<void>(`/api/v1/endpoints/${id}`, { method: "DELETE" }),
}

// Events
export const events = {
  list: (endpointId: string, limit = 50, offset = 0) =>
    request<EventResponse[]>(
      `/api/v1/endpoints/${endpointId}/events?limit=${limit}&offset=${offset}`
    ),
  get: (id: string) => request<EventResponse>(`/api/v1/events/${id}`),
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
    request<ScenarioResponse>("/api/v1/scenarios", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  list: (endpointId: string) =>
    request<ScenarioResponse[]>(
      `/api/v1/endpoints/${endpointId}/scenarios`
    ),
  run: (id: string, body: RunScenarioRequest) =>
    request<ScenarioRunResult>(`/api/v1/scenarios/${id}/run`, {
      method: "POST",
      body: JSON.stringify(body),
    }),
  runAll: (
    endpointId: string,
    body: RunScenarioRequest,
    apiKey?: string
  ) =>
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
  list: () => request<APIKeyListItem[]>("/api/v1/keys"),
  create: (body: CreateKeyRequest) =>
    request<CreateKeyResponse>("/api/v1/keys", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  revoke: (id: string) =>
    request<void>(`/api/v1/keys/${id}`, { method: "DELETE" }),
}

// Billing
export const billing = {
  checkout: (plan: string, provider: "polar" | "flutterwave" = "polar") =>
    request<{ url: string }>(`/billing/checkout?plan=${plan}&provider=${provider}`),
}

// Tunnels
export const tunnels = {
  list: () => request<TunnelResponse[]>("/api/v1/tunnels"),
  reserve: (body: ReserveSlugRequest) =>
    request<TunnelResponse>("/api/v1/tunnels/reserve", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  revoke: (id: string) =>
    request<void>(`/api/v1/tunnels/${id}`, { method: "DELETE" }),
}
