'use client'

import { type ReactNode } from 'react'
import { type DropzoneOptions } from 'react-dropzone'
import { FileDropzone } from '@/components/shared/file-dropzone'
import { ToolProcessingOverlay } from '@/components/shared/tool-processing-overlay'
import { UploadedFilesList } from '@/components/shared/uploaded-files-list'
import { StatusMessage, ToolButton } from '@/components/shared/tool-ui'
import { cn } from '@/lib/utils'

interface ToolWorkspaceProps {
  files: File[]
  onFilesChange: (files: File[]) => void
  loading?: boolean
  loadingMessage?: string
  error?: string | null
  success?: string | null
  onRun: () => void
  runLabel: string
  runDisabled?: boolean
  multiple?: boolean
  accept?: DropzoneOptions['accept']
  dropzoneLabel?: string
  dropzoneHint?: string
  showFileList?: boolean
  reorderable?: boolean
  appendOnDrop?: boolean
  children?: ReactNode
  className?: string
}

export function ToolWorkspace({
  files,
  onFilesChange,
  loading = false,
  loadingMessage = 'Processing your file…',
  error,
  success,
  onRun,
  runLabel,
  runDisabled,
  multiple = false,
  accept,
  dropzoneLabel,
  dropzoneHint = 'Max 50 MB per file',
  showFileList = true,
  reorderable = false,
  appendOnDrop = false,
  children,
  className,
}: ToolWorkspaceProps) {
  function handleDrop(incoming: File[]) {
    if (!incoming.length) return
    if (appendOnDrop && multiple) {
      onFilesChange([...files, ...incoming])
    } else {
      onFilesChange(incoming)
    }
  }

  function removeFile(index: number) {
    onFilesChange(files.filter((_, i) => i !== index))
  }

  function reorderFile(from: number, to: number) {
    if (to < 0 || to >= files.length) return
    const next = [...files]
    const [item] = next.splice(from, 1)
    next.splice(to, 0, item)
    onFilesChange(next)
  }

  return (
    <div className={cn('relative space-y-4', className)}>
      <ToolProcessingOverlay show={loading} message={loadingMessage} />

      <FileDropzone
        onFiles={handleDrop}
        multiple={multiple}
        accept={accept}
        disabled={loading}
        label={
          files.length
            ? multiple
              ? 'Drop more files or click to add'
              : 'Drop a new file to replace'
            : dropzoneLabel ?? 'Drag & drop files here, or click to browse'
        }
        hint={dropzoneHint}
        compact={files.length > 0}
      />

      {showFileList && (
        <UploadedFilesList
          files={files}
          onRemove={loading ? undefined : removeFile}
          onReorder={reorderable ? reorderFile : undefined}
          reorderable={reorderable}
        />
      )}

      {children}

      {error && <StatusMessage type="error" message={error} />}
      {success && <StatusMessage type="success" message={success} />}

      <ToolButton
        loading={loading}
        disabled={runDisabled ?? !files.length}
        onClick={onRun}
      >
        {runLabel}
      </ToolButton>
    </div>
  )
}
