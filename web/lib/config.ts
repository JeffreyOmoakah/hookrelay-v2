export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080"
export const getTunnelUrl = (slug: string) => `${API_URL}/t/${slug}`
export const TUNNEL_HOST = new URL(API_URL).host
