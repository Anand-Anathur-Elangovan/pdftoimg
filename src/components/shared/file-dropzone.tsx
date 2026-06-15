'use client'

import { useCallback } from 'react'
import { useDropzone, type DropzoneOptions } from 'react-dropzone'
import { cn } from '@/lib/utils'

interface FileDropzoneProps {
  onFiles: (files: File[]) => void
  accept?: DropzoneOptions['accept']
  multiple?: boolean
  maxSize?: number
  disabled?: boolean
  label?: string
  hint?: string
  className?: string
  compact?: boolean
}

export function FileDropzone({
  onFiles,
  accept = { 'application/pdf': ['.pdf'] },
  multiple = false,
  maxSize = 50 * 1024 * 1024,
  disabled,
  label = 'Drag & drop files here, or click to browse',
  hint,
  className,
  compact = false,
}: FileDropzoneProps) {
  const onDrop = useCallback(
    (accepted: File[]) => {
      if (accepted.length) onFiles(accepted)
    },
    [onFiles],
  )

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept,
    multiple,
    maxSize,
    disabled,
  })

  return (
    <div
      {...getRootProps()}
      className={cn(
        'cursor-pointer rounded-xl border-2 border-dashed text-center transition-colors',
        compact ? 'p-4' : 'p-8',
        isDragActive ? 'border-primary bg-primary/10' : 'border-muted-foreground/30 hover:border-primary/50',
        disabled && 'pointer-events-none opacity-50',
        className,
      )}
    >
      <input {...getInputProps()} />
      <p className="text-sm font-medium">{isDragActive ? 'Drop files here…' : label}</p>
      {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
    </div>
  )
}
