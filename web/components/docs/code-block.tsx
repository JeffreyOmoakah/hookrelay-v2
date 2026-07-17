"use client"

import { useState } from "react"
import { Check, Copy } from "lucide-react"
import { cn } from "@/lib/utils"

interface CodeBlockProps {
  code: string
  language?: string
  filename?: string
  className?: string
}

const LANG_LABELS: Record<string, string> = {
  bash: "bash",
  sh: "bash",
  json: "json",
  javascript: "JavaScript",
  js: "JavaScript",
  typescript: "TypeScript",
  ts: "TypeScript",
  go: "Go",
  python: "Python",
  py: "Python",
  yaml: "YAML",
  yml: "YAML",
  sql: "SQL",
  text: "Text",
}

export function CodeBlock({ code, language = "text", filename, className }: CodeBlockProps) {
  const [copied, setCopied] = useState(false)

  async function onCopy() {
    await navigator.clipboard.writeText(code)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const label = LANG_LABELS[language] ?? language

  return (
    <div className={cn("group relative overflow-hidden rounded-lg border border-border bg-[#0a0a0a]", className)}>
      {/* Header bar */}
      <div className="flex items-center justify-between border-b border-border/50 bg-[#0c0c0c] px-4 py-2">
        <div className="flex items-center gap-2">
          {filename && (
            <span className="text-[11px] font-mono text-muted-foreground/60">{filename}</span>
          )}
          {!filename && label && (
            <span className="text-[10px] font-mono font-medium uppercase tracking-wider text-muted-foreground/40">
              {label}
            </span>
          )}
        </div>
        <button
          onClick={onCopy}
          className="flex items-center gap-1.5 rounded-md px-2 py-1 text-[11px] text-muted-foreground/60 transition-colors hover:bg-[#1a1a1a] hover:text-foreground"
        >
          {copied ? (
            <>
              <Check className="h-3 w-3 text-primary" />
              <span className="text-primary">Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3 w-3" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>

      {/* Code content */}
      <div className="overflow-x-auto p-4">
        <pre className="font-mono text-[13px] leading-relaxed">
          <code className={cn(
            language === "bash" || language === "sh" ? "text-muted-foreground" : "",
          )}>
            {code}
          </code>
        </pre>
      </div>
    </div>
  )
}
