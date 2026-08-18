import { cn } from "@/lib/utils"

interface PageHeaderProps {
  title: string
  description?: string
  badge?: string
  className?: string
}

export function PageHeader({ title, description, badge, className }: PageHeaderProps) {
  return (
    <div className={cn("mb-8", className)}>
      {badge && (
        <span className="mb-3 inline-flex items-center rounded-full bg-[var(--link-bg-soft)] px-3 py-1 caption-mono uppercase text-[var(--link)]">
          {badge}
        </span>
      )}
      <h1 className="display-lg text-[var(--ink)]">
        {title}
      </h1>
      {description && (
        <p className="mt-3 text-body-lg text-[var(--body)] leading-relaxed max-w-2xl">
          {description}
        </p>
      )}
      <div className="mt-6 h-px bg-[var(--hairline)]" />
    </div>
  )
}
