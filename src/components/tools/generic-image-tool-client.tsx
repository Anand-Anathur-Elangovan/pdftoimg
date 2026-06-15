'use client'

import { useEffect, useRef, useState } from 'react'
import { ToolPanel } from '@/components/shared/tool-ui'
import { ToolWorkspace } from '@/components/shared/tool-workspace'
import { useToolRunner } from '@/hooks/use-tool-runner'
import { getImageToolConfig } from '@/lib/tools/pdf-tool-config'
import { processImageTool } from '@/lib/tools/processors'
import { type ToolDefinition } from '@/lib/tools/registry'
import { downloadBlob } from '@/lib/utils'

export function GenericImageToolClient({ tool }: { tool: ToolDefinition }) {
  const config = getImageToolConfig(tool.slug)
  const [files, setFiles] = useState<File[]>([])
  const [preview, setPreview] = useState<string | null>(null)
  const [extra, setExtra] = useState(
    config.extra?.type === 'text' ? (config.extra.defaultValue ?? '') : '',
  )
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const { loading, error, success, run } = useToolRunner()

  useEffect(() => {
    if (!files[0]) {
      setPreview(null)
      return
    }
    const url = URL.createObjectURL(files[0])
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [files])

  async function handleRun() {
    if (!files[0]) throw new Error('Please upload an image.')

    await run(async () => {
      const result = await processImageTool(
        tool.slug,
        files[0],
        { text: extra, quality: 0.85, scale: tool.slug === 'upscale-image' ? 2 : 1 },
        canvasRef.current,
      )
      if (result.blob) {
        downloadBlob(result.blob, result.filename ?? config.outputName)
      } else {
        throw new Error('No output generated')
      }
    })
  }

  return (
    <ToolWorkspace
      files={files}
      onFilesChange={setFiles}
      loading={loading}
      loadingMessage="Processing image…"
      error={error}
      success={success}
      onRun={handleRun}
      runLabel={config.runLabel}
      accept={{ 'image/*': ['.png', '.jpg', '.jpeg', '.webp', '.gif', '.svg'] }}
      dropzoneLabel={'Drop image for ' + tool.name}
      dropzoneHint="Max 50 MB · processed in your browser"
    >
      {config.extra?.type === 'text' && (
        <ToolPanel title={config.extra.label}>
          <input
            value={extra}
            onChange={(e) => setExtra(e.target.value)}
            placeholder={config.extra.placeholder}
            className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
          />
        </ToolPanel>
      )}

      {preview && (
        <ToolPanel title="Preview">
          <div className="flex justify-center rounded-lg border bg-muted/30 p-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={preview}
              alt="Uploaded preview"
              className="max-h-64 max-w-full rounded object-contain"
            />
          </div>
        </ToolPanel>
      )}

      <canvas ref={canvasRef} className="hidden" aria-hidden />
    </ToolWorkspace>
  )
}
