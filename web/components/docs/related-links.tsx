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
    <div className="mt-12 border-t border-[var(--hairline)] pt-8">
      <h3 className="mb-4 caption-mono uppercase text-[var(--mute)]">
        Related
      </h3>
      <div className="grid gap-3 sm:grid-cols-2">
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="group flex items-start gap-3 rounded-md bg-[var(--canvas)] shadow-level-1 transition-all hover:shadow-level-2 p-4"
          >
            <div className="min-w-0 flex-1">
              <p className="text-body-sm-strong text-[var(--ink)] group-hover:text-[var(--link)] transition-colors">
                {link.title}
              </p>
              {link.description && (
                <p className="mt-1 caption text-[var(--body)] line-clamp-2">
                  {link.description}
                </p>
              )}
            </div>
            <ChevronRight className="mt-0.5 h-4 w-4 shrink-0 text-[var(--mute)] group-hover:text-[var(--link)] transition-colors" />
          </Link>
        ))}
      </div>
    </div>
  )
}
