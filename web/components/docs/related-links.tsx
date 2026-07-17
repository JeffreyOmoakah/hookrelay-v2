import Link from "next/link"
import { ChevronRight } from "lucide-react"

interface RelatedLinksProps {
  links: Array<{
    title: string
    href: string
    description?: string
  }>
}

export function RelatedLinks({ links }: RelatedLinksProps) {
  return (
    <div className="mt-12 border-t border-border/50 pt-8">
      <h3 className="mb-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground/60">
        Related
      </h3>
      <div className="grid gap-3 sm:grid-cols-2">
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="group flex items-start gap-3 rounded-lg border border-border/50 bg-card/50 p-4 transition-all hover:border-primary/20 hover:bg-card"
          >
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-foreground group-hover:text-primary transition-colors">
                {link.title}
              </p>
              {link.description && (
                <p className="mt-1 text-xs text-muted-foreground line-clamp-2">
                  {link.description}
                </p>
              )}
            </div>
            <ChevronRight className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground/40 group-hover:text-primary transition-colors" />
          </Link>
        ))}
      </div>
    </div>
  )
}
