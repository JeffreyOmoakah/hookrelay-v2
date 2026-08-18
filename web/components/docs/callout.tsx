import { AlertCircle, Info, Lightbulb, AlertTriangle } from "lucide-react"
import { cn } from "@/lib/utils"

interface CalloutProps {
  type?: "info" | "warning" | "tip" | "note"
  title?: string
  children: React.ReactNode
  className?: string
}

const STYLES = {
  info: {
    border: "border-[var(--link)]/20",
    bg: "bg-[var(--link-bg-soft)]",
    icon: <Info className="h-4 w-4 text-[var(--link)]" />,
    title: "text-[var(--link)]",
  },
  warning: {
    border: "border-[var(--warning)]/20",
    bg: "bg-[var(--warning-soft)]",
    icon: <AlertTriangle className="h-4 w-4 text-[var(--warning-deep)]" />,
    title: "text-[var(--warning-deep)]",
  },
  tip: {
    border: "border-[var(--cyan)]/20",
    bg: "bg-[var(--cyan-soft)]",
    icon: <Lightbulb className="h-4 w-4 text-[var(--cyan-deep)]" />,
    title: "text-[var(--cyan-deep)]",
  },
  note: {
    border: "border-[var(--hairline)]",
    bg: "bg-[var(--canvas-soft)]",
    icon: <AlertCircle className="h-4 w-4 text-[var(--mute)]" />,
    title: "text-[var(--mute)]",
  },
}

export function Callout({ type = "info", title, children, className }: CalloutProps) {
  const style = STYLES[type]

  return (
    <div className={cn("my-4 rounded-md border p-4", style.border, style.bg, className)}>
      <div className="flex items-start gap-3">
        <div className="mt-0.5 shrink-0">{style.icon}</div>
        <div className="min-w-0">
          {title && (
            <p className={cn("mb-1 text-body-sm-strong", style.title)}>
              {title}
            </p>
          )}
          <div className="text-body-sm text-[var(--body)] leading-relaxed">
            {children}
          </div>
        </div>
      </div>
    </div>
  )
}
