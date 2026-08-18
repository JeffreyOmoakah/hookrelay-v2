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
    <div className={cn("group relative overflow-hidden rounded-md bg-[var(--ink)]", className)}>
      <div className="flex items-center justify-between border-b border-white/10 bg-[#1a1a1a] px-4 py-2">
        <div className="flex items-center gap-2">
          {filename && (
            <span className="caption-mono text-white/40">{filename}</span>
          )}
          {!filename && label && (
            <span className="caption-mono text-white/40">
              {label}
            </span>
          )}
        </div>
        <button
          onClick={onCopy}
          className="flex items-center gap-1.5 rounded-md px-2 py-1 text-[11px] text-white/40 transition-colors hover:text-white hover:bg-white/10"
        >
          {copied ? (
            <>
              <Check className="h-3 w-3 text-[var(--cyan)]" />
              <span className="text-[var(--cyan)]">Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3 w-3" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>

      <div className="overflow-x-auto p-4">
        <pre className="code-text text-white/70">
          <code>
            {code}
          </code>
        </pre>
      </div>
    </div>
  )
}
