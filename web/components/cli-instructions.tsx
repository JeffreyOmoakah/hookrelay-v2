"use client"

import { useState } from "react"
import { Check, Copy, Terminal } from "lucide-react"
import { cn } from "@/lib/utils"

interface CLIInstructionsProps {
  className?: string
}

const COMMANDS = [
  {
    label: "Install the CLI",
    command: "curl -fsSL https://hookrelay.dev/install.sh | sh",
  },
  {
    label: "Authenticate",
    command: "hookrelay login",
  },
  {
    label: "Start a tunnel",
    command: "hookrelay tunnel 3000",
  },
  {
    label: "Use a custom slug (paid plan)",
    command: "hookrelay tunnel 3000 --slug my-app",
  },
]

function CopyableCommand({ command }: { command: string }) {
  const [copied, setCopied] = useState(false)

  const onCopy = async () => {
    await navigator.clipboard.writeText(command)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  return (
    <div className="group relative flex items-center gap-3 rounded-md border border-border/50 bg-[#0a0a0a] px-4 py-3 transition-all hover:border-amber-500/20">
      <span className="text-primary font-mono text-sm select-none">$</span>
      <code className="flex-1 font-mono text-sm text-foreground">{command}</code>
      <button
        onClick={onCopy}
        className="flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground hover:text-foreground hover:bg-[#1a1a1a] transition-all"
      >
        {copied ? (
          <Check className="h-3.5 w-3.5 text-primary" />
        ) : (
          <Copy className="h-3.5 w-3.5" />
        )}
      </button>
    </div>
  )
}

export function CLIInstructions({ className }: CLIInstructionsProps) {
  return (
    <div className={cn("rounded-lg border border-border bg-card overflow-hidden", className)}>
      {/* Header */}
      <div className="flex items-center gap-2 border-b border-border/50 bg-[#0c0c0c] px-4 py-3">
        <div className="flex items-center gap-1.5">
          <div className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
          <div className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
          <div className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
        </div>
        <div className="ml-3 flex items-center gap-2">
          <Terminal className="h-3.5 w-3.5 text-muted-foreground/50" />
          <span className="text-xs font-mono text-muted-foreground/60 tracking-wide">
            Quick Start
          </span>
        </div>
      </div>

      {/* Commands */}
      <div className="p-5 space-y-4">
        {COMMANDS.map((item, i) => (
          <div key={i}>
            <p className="mb-2 text-xs font-medium text-muted-foreground">
              {item.label}
            </p>
            <CopyableCommand command={item.command} />
          </div>
        ))}
      </div>

      {/* Footer note */}
      <div className="border-t border-border/50 bg-[#0a0a0a] px-5 py-3">
        <p className="text-xs text-muted-foreground">
          <span className="text-amber-400 font-semibold">Tip:</span> Free plans get ephemeral slugs. Upgrade to reserve custom slugs that persist across disconnects.
        </p>
      </div>
    </div>
  )
}
