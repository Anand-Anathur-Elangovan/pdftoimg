'use client'

import { FileText, GripVertical, ImageIcon, X } from 'lucide-react'
import { formatBytes, cn } from '@/lib/utils'

interface UploadedFilesListProps {
  files: File[]
  onRemove?: (index: number) => void
  onReorder?: (from: number, to: number) => void
  reorderable?: boolean
  className?: string
}

function fileIcon(type: string) {
  if (type.startsWith('image/')) return ImageIcon
  return FileText
}

export function UploadedFilesList({
  files,
  onRemove,
  onReorder,
  reorderable,
  className,
}: UploadedFilesListProps) {
  if (!files.length) return null

  return (
    <div className={cn('space-y-2', className)}>
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold">
          Uploaded files ({files.length})
        </p>
      </div>
      <ul className="divide-y rounded-lg border bg-muted/30">
        {files.map((file, index) => {
          const Icon = fileIcon(file.type)
          return (
            <li
              key={`${file.name}-${file.size}-${index}`}
              className="flex items-center gap-3 px-3 py-2.5"
            >
              {reorderable && onReorder && (
                <div className="flex flex-col gap-0.5">
                  <button
                    type="button"
                    aria-label="Move up"
                    disabled={index === 0}
                    onClick={() => onReorder(index, index - 1)}
                    className="rounded p-0.5 text-muted-foreground hover:bg-muted disabled:opacity-30"
                  >
                    ▲
                  </button>
                  <GripVertical className="h-4 w-4 text-muted-foreground/50" />
                  <button
                    type="button"
                    aria-label="Move down"
                    disabled={index === files.length - 1}
                    onClick={() => onReorder(index, index + 1)}
                    className="rounded p-0.5 text-muted-foreground hover:bg-muted disabled:opacity-30"
                  >
                    ▼
                  </button>
                </div>
              )}
              <Icon className="h-5 w-5 shrink-0 text-primary" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{file.name}</p>
                <p className="text-xs text-muted-foreground">{formatBytes(file.size)}</p>
              </div>
              {onRemove && (
                <button
                  type="button"
                  aria-label={'Remove ' + file.name}
                  onClick={() => onRemove(index)}
                  className="rounded-lg p-1.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
