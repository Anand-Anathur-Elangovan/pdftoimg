'use client'

import { cn } from '@/lib/utils'

interface ToolButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  loading?: boolean
  variant?: 'primary' | 'secondary' | 'destructive'
}

export function ToolButton({ loading, variant = 'primary', className, children, disabled, ...props }: ToolButtonProps) {
  return (
    <button
      type="button"
      disabled={disabled || loading}
      className={cn(
        'inline-flex w-full items-center justify-center gap-2 rounded-lg px-4 py-3 text-sm font-semibold transition-all disabled:cursor-not-allowed disabled:opacity-50',
        variant === 'primary' && 'bg-primary text-primary-foreground hover:opacity-90',
        variant === 'secondary' && 'border bg-background hover:bg-muted',
        variant === 'destructive' && 'bg-destructive text-destructive-foreground',
        className,
      )}
      {...props}
    >
      {loading && (
        <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
      )}
      {children}
    </button>
  )
}

export function ToolPanel({ title, children, className }: { title?: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={cn('space-y-4 rounded-xl border bg-card p-4', className)}>
      {title && <h3 className="text-sm font-semibold">{title}</h3>}
      {children}
    </div>
  )
}

export function StatusMessage({ type, message }: { type: 'error' | 'success' | 'info'; message: string }) {
  return (
    <div
      className={cn(
        'rounded-lg border p-3 text-sm',
        type === 'error' && 'border-destructive/30 bg-destructive/10 text-destructive',
        type === 'success' && 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
        type === 'info' && 'border-blue-500/30 bg-blue-500/10 text-blue-700 dark:text-blue-300',
      )}
    >
      {message}
    </div>
  )
}
