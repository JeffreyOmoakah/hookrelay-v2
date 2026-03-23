import Link from "next/link"
import { Radio } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center">
      <Radio className="h-12 w-12 text-muted-foreground" />
      <h1 className="mt-6 text-4xl font-bold tracking-tight">404</h1>
      <p className="mt-2 text-muted-foreground">
        This page doesn&apos;t exist.
      </p>
      <Link href="/" className="mt-6">
        <Button variant="ghost">Go home</Button>
      </Link>
    </div>
  )
}
