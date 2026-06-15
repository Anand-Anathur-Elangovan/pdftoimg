'use client'

import { useState } from 'react'
import { ToolPanel } from '@/components/shared/tool-ui'
import { ToolWorkspace } from '@/components/shared/tool-workspace'
import { useToolRunner } from '@/hooks/use-tool-runner'
import { getPdfToolConfig } from '@/lib/tools/pdf-tool-config'
import { processPdfTool } from '@/lib/tools/processors'
import { type ToolDefinition } from '@/lib/tools/registry'
import { downloadBlob } from '@/lib/utils'

function ExtraPanel({
  field,
  value,
  onChange,
}: {
  field: NonNullable<ReturnType<typeof getPdfToolConfig>['extra']>
  value: string
  onChange: (v: string) => void
}) {
  if (field.type === 'none') return null

  if (field.type === 'rotation') {
    return (
      <ToolPanel title="Rotation">
        <select
          value={value || '90'}
          onChange={(e) => onChange(e.target.value)}
          className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
        >
          <option value="90">90° clockwise</option>
          <option value="180">180°</option>
          <option value="270">270° clockwise</option>
        </select>
      </ToolPanel>
    )
  }

  return (
    <ToolPanel title={field.label}>
      {field.type === 'csv-data' ? (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={'Column1,Column2\nValue1,Value2'}
          rows={4}
          className="w-full rounded-lg border bg-background px-3 py-2 font-mono text-sm"
        />
      ) : (
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={field.placeholder}
          className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
        />
      )}
    </ToolPanel>
  )
}

export function GenericPdfToolClient({ tool }: { tool: ToolDefinition }) {
  const config = getPdfToolConfig(tool.slug)
  const [files, setFiles] = useState<File[]>([])
  const defaultExtra =
    config.extra?.type === 'text'
      ? (config.extra.defaultValue ?? '')
      : config.extra?.type === 'rotation'
        ? '90'
        : ''
  const [extra, setExtra] = useState(defaultExtra)
  const { loading, error, success, run } = useToolRunner()

  async function handleRun() {
    if (!files.length) throw new Error('Please upload a file.')
    if (config.extra?.type === 'text' && tool.slug === 'redact-pdf' && !extra.trim()) {
      throw new Error('Enter text to redact.')
    }

    await run(async () => {
      const blob = await processPdfTool(tool.slug, files, { extra })
      downloadBlob(blob, config.outputName)
    })
  }

  return (
    <ToolWorkspace
      files={files}
      onFilesChange={setFiles}
      loading={loading}
      loadingMessage={config.loadingMessage ?? 'Processing PDF…'}
      error={error}
      success={success}
      onRun={handleRun}
      runLabel={config.runLabel}
      multiple={config.multiple}
      appendOnDrop={config.appendOnDrop}
      reorderable={config.reorderable}
      accept={
        tool.slug === 'jpg-to-pdf'
          ? { 'image/*': ['.jpg', '.jpeg', '.png', '.webp'] }
          : { 'application/pdf': ['.pdf'] }
      }
      dropzoneLabel={'Drop file for ' + tool.name}
      dropzoneHint="Max 50 MB · processed in your browser"
    >
      {config.extra && (
        <ExtraPanel field={config.extra} value={extra} onChange={setExtra} />
      )}
    </ToolWorkspace>
  )
}

export function RotatePdfClient({ tool }: { tool: ToolDefinition }) {
  return <GenericPdfToolClient tool={tool} />
}
