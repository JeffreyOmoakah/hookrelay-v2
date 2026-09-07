import { NextRequest, NextResponse } from "next/server"

const BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080"

// Headers that must not be blindly forwarded in either direction:
// hop-by-hop headers, plus length/encoding headers describing the *current*
// hop's body. fetch() transparently decompresses gzip/deflate/br responses,
// so forwarding an upstream `content-encoding` while sending the decoded
// body makes browsers fail with ERR_CONTENT_DECODING_FAILED. That is exactly
// what broke production logins: Render answers Brotli to undici's default
// `accept-encoding`, and the proxy used to forward the stale header.
const REQUEST_HEADERS_TO_STRIP = new Set([
  "host",
  "connection",
  "keep-alive",
  "transfer-encoding",
  "upgrade",
  "content-length",
  "accept-encoding",
])

const RESPONSE_HEADERS_TO_STRIP = new Set([
  "connection",
  "keep-alive",
  "transfer-encoding",
  "content-encoding",
  "content-length",
])

async function proxyRequest(
  request: NextRequest,
  path: string[]
): Promise<NextResponse> {
  const backendPath = "/" + path.join("/")
  const url = new URL(request.url)
  const backendUrl = `${BASE}${backendPath}${url.search}`

  const headers = new Headers()
  request.headers.forEach((value, key) => {
    if (!REQUEST_HEADERS_TO_STRIP.has(key.toLowerCase())) {
      headers.set(key, value)
    }
  })
  // Ask the upstream for an uncompressed body so what we receive is exactly
  // what we forward; stripping response encoding headers below is the
  // second line of defense.
  headers.set("accept-encoding", "identity")

  const init: RequestInit = {
    method: request.method,
    headers,
  }

  if (request.method !== "GET" && request.method !== "HEAD") {
    init.body = await request.arrayBuffer()
  }

  const res = await fetch(backendUrl, init)

  const responseHeaders = new Headers()
  res.headers.forEach((value, key) => {
    if (!RESPONSE_HEADERS_TO_STRIP.has(key.toLowerCase())) {
      responseHeaders.set(key, value)
    }
  })

  const body = await res.arrayBuffer()

  return new NextResponse(body, {
    status: res.status,
    headers: responseHeaders,
  })
}

export async function GET(
  request: NextRequest,
  { params }: { params: { path: string[] } }
) {
  return proxyRequest(request, params.path)
}

export async function POST(
  request: NextRequest,
  { params }: { params: { path: string[] } }
) {
  return proxyRequest(request, params.path)
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { path: string[] } }
) {
  return proxyRequest(request, params.path)
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { path: string[] } }
) {
  return proxyRequest(request, params.path)
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { path: string[] } }
) {
  return proxyRequest(request, params.path)
}
