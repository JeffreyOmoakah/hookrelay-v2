import { cn } from "@/lib/utils"
import { CodeBlock } from "./code-block"

interface APIEndpointProps {
  method: "GET" | "POST" | "PUT" | "DELETE" | "PATCH"
  path: string
  description?: string
  auth?: "session" | "apikey" | "public"
  parameters?: Array<{
    name: string
    type: string
    required?: boolean
    description: string
  }>
  requestBody?: {
    language?: string
    code: string
  }
  responseBody?: {
    language?: string
    code: string
  }
  className?: string
}

const METHOD_STYLES = {
  GET: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  POST: "bg-green-500/10 text-green-400 border-green-500/20",
  PUT: "bg-orange-500/10 text-orange-400 border-orange-500/20",
  DELETE: "bg-red-500/10 text-red-400 border-red-500/20",
  PATCH: "bg-purple-500/10 text-purple-400 border-purple-500/20",
}

const AUTH_LABELS = {
  session: "Session Cookie",
  apikey: "API Key",
  public: "Public",
}

const AUTH_STYLES = {
  session: "bg-cyan-500/10 text-cyan-400",
  apikey: "bg-violet-500/10 text-violet-400",
  public: "bg-zinc-500/10 text-zinc-400",
}

export function APIEndpoint({
  method,
  path,
  description,
  auth,
  parameters,
  requestBody,
  responseBody,
  className,
}: APIEndpointProps) {
  return (
    <div className={cn("my-6 rounded-lg border border-border bg-card overflow-hidden", className)}>
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-border/50 bg-[#0c0c0c] px-4 py-3">
        <span
          className={cn(
            "inline-flex items-center rounded border px-2 py-0.5 text-[11px] font-mono font-bold tracking-wide",
            METHOD_STYLES[method]
          )}
        >
          {method}
        </span>
        <code className="flex-1 font-mono text-sm text-foreground">{path}</code>
        {auth && (
          <span className={cn("rounded px-2 py-0.5 text-[10px] font-medium", AUTH_STYLES[auth])}>
            {AUTH_LABELS[auth]}
          </span>
        )}
      </div>

      {/* Content */}
      <div className="p-4 space-y-4">
        {description && (
          <p className="text-sm text-muted-foreground leading-relaxed">{description}</p>
        )}

        {/* Parameters */}
        {parameters && parameters.length > 0 && (
          <div>
            <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground/70">
              Parameters
            </h4>
            <div className="rounded-md border border-border/50 overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border/50 bg-[#0c0c0c]">
                    <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground">Name</th>
                    <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground">Type</th>
                    <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground">Required</th>
                    <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground">Description</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/30">
                  {parameters.map((param) => (
                    <tr key={param.name}>
                      <td className="px-3 py-2 font-mono text-xs text-foreground">{param.name}</td>
                      <td className="px-3 py-2 text-xs text-muted-foreground">{param.type}</td>
                      <td className="px-3 py-2 text-xs">
                        {param.required ? (
                          <span className="text-red-400">Required</span>
                        ) : (
                          <span className="text-muted-foreground/60">Optional</span>
                        )}
                      </td>
                      <td className="px-3 py-2 text-xs text-muted-foreground">{param.description}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Request Body */}
        {requestBody && (
          <div>
            <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground/70">
              Request Body
            </h4>
            <CodeBlock
              code={requestBody.code}
              language={requestBody.language ?? "json"}
            />
          </div>
        )}

        {/* Response Body */}
        {responseBody && (
          <div>
            <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground/70">
              Response
            </h4>
            <CodeBlock
              code={responseBody.code}
              language={responseBody.language ?? "json"}
            />
          </div>
        )}
      </div>
    </div>
  )
}
