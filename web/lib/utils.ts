import { clsx, type ClassValue } from "clsx"
import { extendTailwindMerge } from "tailwind-merge"

// Register the project's custom fontSize tokens (see tailwind.config.ts) so
// twMerge classifies text-body-* / text-display-* / text-caption / text-code
// as font-size classes. Without this, tailwind-merge treats them as unknown
// text-* classes — i.e. text colors — and drops conflicting ones, which made
// primary button labels render black-on-black (invisible).
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      "font-size": [
        {
          text: [
            "display-xl",
            "display-lg",
            "display-md",
            "display-sm",
            "body-lg",
            "body-md",
            "body-sm",
            "body-sm-strong",
            "caption",
            "code",
          ],
        },
      ],
    },
  },
})

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
