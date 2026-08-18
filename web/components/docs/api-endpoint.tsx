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
  GET: "bg-[var(--link-bg-soft)] text-[var(--link)]",
  POST: "bg-[var(--cyan-soft)] text-[var(--cyan-deep)]",
  PUT: "bg-[var(--warning-soft)] text-[var(--warning-deep)]",
  DELETE: "bg-[var(--error-soft)] text-[var(--error)]",
  PATCH: "bg-[var(--violet-soft)] text-[var(--violet)]",
}

const AUTH_LABELS = {
  session: "Session Cookie",
  apikey: "API Key",
  public: "Public",
}

const AUTH_STYLES = {
  session: "bg-[var(--cyan-soft)] text-[var(--cyan-deep)]",
  apikey: "bg-[var(--violet-soft)] text-[var(--violet)]",
  public: "bg-[var(--canvas-soft-2)] text-[var(--mute)]",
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
    <div className={cn("my-6 bg-[var(--canvas)] shadow-level-2 rounded-md overflow-hidden", className)}>
      <div className="flex items-center gap-3 bg-[var(--ink)] px-4 py-3">
        <span
          className={cn(
            "inline-flex items-center rounded px-2 py-0.5 text-[11px] font-mono font-bold tracking-wide",
            METHOD_STYLES[method]
          )}
        >
          {method}
        </span>
        <code className="code-text flex-1 text-white">{path}</code>
        {auth && (
          <span className={cn("rounded px-2 py-0.5 text-[10px] font-medium", AUTH_STYLES[auth])}>
            {AUTH_LABELS[auth]}
          </span>
        )}
      </div>

      <div className="p-4 space-y-4">
        {description && (
          <p className="text-body-sm text-[var(--body)] leading-relaxed">{description}</p>
        )}

        {parameters && parameters.length > 0 && (
          <div>
            <h4 className="mb-2 caption-mono uppercase text-[var(--mute)]">
              Parameters
            </h4>
            <div className="rounded-md border border-[var(--hairline)] overflow-hidden">
              <table className="w-full text-body-sm">
                <thead>
                  <tr className="border-b border-[var(--hairline)] bg-[var(--canvas-soft)]">
                    <th className="px-3 py-2 text-left text-body-sm font-medium text-[var(--body)]">Name</th>
                    <th className="px-3 py-2 text-left text-body-sm font-medium text-[var(--body)]">Type</th>
                    <th className="px-3 py-2 text-left text-body-sm font-medium text-[var(--body)]">Required</th>
                    <th className="px-3 py-2 text-left text-body-sm font-medium text-[var(--body)]">Description</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--hairline)]">
                  {parameters.map((param) => (
                    <tr key={param.name}>
                      <td className="px-3 py-2 font-mono text-body-sm text-[var(--ink)]">{param.name}</td>
                      <td className="px-3 py-2 text-body-sm text-[var(--body)]">{param.type}</td>
                      <td className="px-3 py-2 text-body-sm">
                        {param.required ? (
                          <span className="text-[var(--error)]">Required</span>
                        ) : (
                          <span className="text-[var(--mute)]">Optional</span>
                        )}
                      </td>
                      <td className="px-3 py-2 text-body-sm text-[var(--body)]">{param.description}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {requestBody && (
          <div>
            <h4 className="mb-2 caption-mono uppercase text-[var(--mute)]">
              Request Body
            </h4>
            <CodeBlock
              code={requestBody.code}
              language={requestBody.language ?? "json"}
            />
          </div>
        )}

        {responseBody && (
          <div>
            <h4 className="mb-2 caption-mono uppercase text-[var(--mute)]">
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
