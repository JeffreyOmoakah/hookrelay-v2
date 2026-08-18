"use client"

import { useState, useCallback } from "react"
import { Check, Copy } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

interface CopyButtonProps {
  value: string
  className?: string
}

export function CopyButton({ value, className }: CopyButtonProps) {
  const [copied, setCopied] = useState(false)

  const onCopy = useCallback(async () => {
    await navigator.clipboard.writeText(value)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }, [value])

  return (
    <Button
      variant="ghost"
      size="sm"
      className={cn("h-7 w-7 p-0 text-[var(--mute)] hover:text-[var(--ink)]", className)}
      onClick={onCopy}
    >
      {copied ? (
        <Check className="h-3.5 w-3.5 text-[var(--link)]" />
      ) : (
        <Copy className="h-3.5 w-3.5" />
      )}
      <span className="sr-only">Copy</span>
    </Button>
  )
}
