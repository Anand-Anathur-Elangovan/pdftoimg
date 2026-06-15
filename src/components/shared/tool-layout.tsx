import Link from 'next/link'
import { type ToolDefinition } from '@/lib/tools/registry'
import { cn } from '@/lib/utils'

interface ToolLayoutProps {
  tool: ToolDefinition
  children: React.ReactNode
}

export function ToolLayout({ tool, children }: ToolLayoutProps) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <nav className="mb-6 text-sm text-muted-foreground">
        <Link href="/" className="hover:text-foreground">Home</Link>
        <span className="mx-2">/</span>
        <Link href={`/#${tool.category}`} className="capitalize hover:text-foreground">{tool.category}</Link>
        <span className="mx-2">/</span>
        <span className="text-foreground">{tool.name}</span>
      </nav>

      <div className="mb-8">
        <div className="flex items-center gap-3">
          <span className="text-4xl">{tool.icon}</span>
          <div>
            <h1 className="text-2xl font-bold">{tool.name}</h1>
            <p className="text-muted-foreground">{tool.description}</p>
          </div>
        </div>
        <div className="mt-3 flex gap-2">
          {tool.isFree && (
            <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200">
              Free
            </span>
          )}
          {tool.isAI && (
            <span className="rounded-full bg-violet-100 px-2.5 py-0.5 text-xs font-medium text-violet-800 dark:bg-violet-950 dark:text-violet-200">
              AI
            </span>
          )}
          {tool.isPro && (
            <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-800 dark:bg-amber-950 dark:text-amber-200">
              Pro
            </span>
          )}
        </div>
      </div>

      <div className={cn('relative rounded-xl border bg-card p-6 shadow-sm')}>{children}</div>
    </div>
  )
}
