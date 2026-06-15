'use client'

import { cn } from '@/lib/utils'

/** Full-page skeleton shown while a tool route loads */
export function ToolPageSkeleton({ compact }: { compact?: boolean }) {
  return (
    <div className={cn('mx-auto max-w-3xl px-4 py-8 animate-pulse', compact && 'py-4')}>
      <div className="mb-6 flex gap-2">
        <div className="h-4 w-12 rounded bg-muted" />
        <div className="h-4 w-4 rounded bg-muted" />
        <div className="h-4 w-16 rounded bg-muted" />
        <div className="h-4 w-4 rounded bg-muted" />
        <div className="h-4 w-24 rounded bg-muted" />
      </div>
      <div className="mb-8 flex items-center gap-3">
        <div className="h-12 w-12 rounded-lg bg-muted" />
        <div className="space-y-2">
          <div className="h-7 w-48 rounded bg-muted" />
          <div className="h-4 w-72 max-w-full rounded bg-muted" />
        </div>
      </div>
      <div className="space-y-4 rounded-xl border bg-card p-6">
        <div className="h-32 rounded-xl border-2 border-dashed border-muted bg-muted/40" />
        <div className="h-11 rounded-lg bg-muted" />
      </div>
    </div>
  )
}
