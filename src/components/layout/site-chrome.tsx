import Link from 'next/link'
import { APP_NAME } from '@/lib/tools/registry'

export function Header() {
  return (
    <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
        <Link href="/" className="text-lg font-bold text-primary">
          {APP_NAME}
        </Link>
        <nav className="flex items-center gap-4 text-sm">
          <Link href="/#pdf" className="text-muted-foreground hover:text-foreground">PDF</Link>
          <Link href="/#image" className="text-muted-foreground hover:text-foreground">Image</Link>
          <Link href="/#ai" className="text-muted-foreground hover:text-foreground">AI</Link>
          <Link href="/pricing" className="text-muted-foreground hover:text-foreground">Pricing</Link>
          <Link href="/dashboard" className="rounded-lg bg-primary px-3 py-1.5 font-medium text-primary-foreground">
            Dashboard
          </Link>
        </nav>
      </div>
    </header>
  )
}

export function Footer() {
  return (
    <footer className="border-t py-8 text-center text-sm text-muted-foreground">
      <p>{APP_NAME} — Document & Image Intelligence Platform</p>
      <p className="mt-1">Free tools · Browser privacy · AI-powered processing</p>
    </footer>
  )
}
