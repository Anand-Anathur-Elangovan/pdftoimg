'use client'

import { cn } from '@/lib/utils'

interface ToolProcessingOverlayProps {
  show: boolean
  message?: string
  className?: string
}

export function ToolProcessingOverlay({
  show,
  message = 'Processing…',
  className,
}: ToolProcessingOverlayProps) {
  if (!show) return null

  return (
    <div
      className={cn(
        'absolute inset-0 z-20 flex flex-col items-center justify-center rounded-xl bg-background/80 backdrop-blur-sm',
        className,
      )}
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <span className="h-10 w-10 animate-spin rounded-full border-[3px] border-primary border-t-transparent" />
      <p className="mt-4 text-sm font-medium text-foreground">{message}</p>
      <p className="mt-1 text-xs text-muted-foreground">Please wait, do not close this tab</p>
    </div>
  )
}

export function InlineLoader({ label = 'Loading…' }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-3 py-8" role="status">
      <span className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      <span className="text-sm text-muted-foreground">{label}</span>
    </div>
  )
}
