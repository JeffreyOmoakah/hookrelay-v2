// Response types — mirror Go structs exactly

export interface UserResponse {
  id: string
  name: string
  email: string
  plan: "free" | "builder" | "team" | "pro"
  created_at: string
}

export interface EndpointResponse {
  id: string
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
  status: "pending" | "success" | "failed" | "timeout"
  status_code: number | null
  response_body: string | null
  duration_ms: number | null
  error: string | null
  created_at: string
}

export interface ScenarioResponse {
  id: string
  endpoint_id: string
  name: string
  description: string
  payload: Record<string, unknown>
  headers: Record<string, string>
  created_at: string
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
  key: string // raw key — shown once, never returned again
}

// Request types

export interface RegisterRequest {
  name: string
  email: string
  password: string
}
export interface LoginRequest {
  email: string
  password: string
}
export interface CreateEndpointRequest {
  name: string
}
export interface ReplayRequest {
  target_url: string
  modified_body?: Record<string, unknown>
}
export interface CreateScenarioRequest {
  endpoint_id: string
  name: string
  description?: string
  payload: Record<string, unknown>
  headers?: Record<string, string>
}
export interface RunScenarioRequest {
  target_url: string
}
export interface CreateKeyRequest {
  name: string
}

// Tunnel types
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
