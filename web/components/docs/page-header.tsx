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
        <span className="mb-3 inline-flex items-center rounded-full bg-primary/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-primary">
          {badge}
        </span>
      )}
      <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
        {title}
      </h1>
      {description && (
        <p className="mt-3 text-base text-muted-foreground leading-relaxed max-w-2xl">
          {description}
        </p>
      )}
      <div className="mt-6 h-px bg-gradient-to-r from-border via-border/50 to-transparent" />
    </div>
  )
}
