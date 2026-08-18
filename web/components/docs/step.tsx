import { cn } from "@/lib/utils"

interface StepProps {
  number: number
  title: string
  children: React.ReactNode
  className?: string
}

export function Step({ number, title, children, className }: StepProps) {
  return (
    <div className={cn("relative flex gap-4 py-4", className)}>
      <div className="flex shrink-0 flex-col items-center">
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--canvas-soft-2)] text-body-sm-strong text-[var(--ink)] ring-1 ring-[var(--hairline)]">
          {number}
        </div>
        <div className="mt-2 w-px flex-1 bg-[var(--hairline)]" />
      </div>

      <div className="min-w-0 flex-1 pb-4">
        <h3 className="text-body-md-strong text-[var(--ink)]">{title}</h3>
        <div className="mt-2 text-body-sm text-[var(--body)] leading-relaxed">
          {children}
        </div>
      </div>
    </div>
  )
}

interface StepsProps {
  children: React.ReactNode
  className?: string
}

export function Steps({ children, className }: StepsProps) {
  return (
    <div className={cn("my-6", className)}>
      {children}
    </div>
  )
}
