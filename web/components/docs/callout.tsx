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
    border: "border-blue-500/20",
    bg: "bg-blue-500/5",
    icon: <Info className="h-4 w-4 text-blue-400" />,
    title: "text-blue-400",
  },
  warning: {
    border: "border-yellow-500/20",
    bg: "bg-yellow-500/5",
    icon: <AlertTriangle className="h-4 w-4 text-yellow-400" />,
    title: "text-yellow-400",
  },
  tip: {
    border: "border-green-500/20",
    bg: "bg-green-500/5",
    icon: <Lightbulb className="h-4 w-4 text-green-400" />,
    title: "text-green-400",
  },
  note: {
    border: "border-border",
    bg: "bg-secondary/30",
    icon: <AlertCircle className="h-4 w-4 text-muted-foreground" />,
    title: "text-muted-foreground",
  },
}

export function Callout({ type = "info", title, children, className }: CalloutProps) {
  const style = STYLES[type]

  return (
    <div className={cn("my-4 rounded-lg border p-4", style.border, style.bg, className)}>
      <div className="flex items-start gap-3">
        <div className="mt-0.5 shrink-0">{style.icon}</div>
        <div className="min-w-0">
          {title && (
            <p className={cn("mb-1 text-sm font-semibold", style.title)}>
              {title}
            </p>
          )}
          <div className="text-sm text-muted-foreground leading-relaxed">
            {children}
          </div>
        </div>
      </div>
    </div>
  )
}
