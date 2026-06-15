'use client'

import { useState } from 'react'
import { FileDropzone } from '@/components/shared/file-dropzone'
import { ToolButton, ToolPanel, StatusMessage } from '@/components/shared/tool-ui'
import { downloadBlob } from '@/lib/utils'
import { processPdfTool } from '@/lib/tools/processors'

export function RotatePdfClient() {
  const [files, setFiles] = useState<File[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [extra, setExtra] = useState('')

  async function run() {
    if (!files.length) { setError('Please upload a file.'); return }
    setLoading(true)
    setError(null)
    try {
      const blob = await processPdfTool('rotate-pdf', files, { extra })
      downloadBlob(blob, 'rotate-pdf-output.pdf')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Processing failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-4">
      <FileDropzone
        onFiles={(f) => setFiles(f)}
        multiple={false}
        label="Drop PDF file(s) here"
        hint="Max 50 MB per file · processed in your browser"
      />
      
      
      
      <ToolPanel title="Rotation">
        <select value={extra || '90'} onChange={(e) => setExtra(e.target.value)} className="w-full rounded-lg border bg-background px-3 py-2 text-sm">
          <option value="90">90°</option>
          <option value="180">180°</option>
          <option value="270">270°</option>
        </select>
      </ToolPanel>
      
      {error && <StatusMessage type="error" message={error} />}
      <ToolButton loading={loading} onClick={run}>Process Rotate Pdf</ToolButton>
    </div>
  )
}
