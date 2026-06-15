'use client'

import { useState } from 'react'
import { FileDropzone } from '@/components/shared/file-dropzone'
import { ToolButton, ToolPanel, StatusMessage } from '@/components/shared/tool-ui'
import { downloadBlob } from '@/lib/utils'
import { processPdfTool } from '@/lib/tools/processors'

export function MetadataEditorClient() {
  const [files, setFiles] = useState<File[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [extra, setExtra] = useState('')

  async function run() {
    if (!files.length) { setError('Please upload a file.'); return }
    setLoading(true)
    setError(null)
    try {
      const blob = await processPdfTool('metadata-editor', files, { extra })
      downloadBlob(blob, 'metadata-editor-output.pdf')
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
      
      
      
      
      
      {error && <StatusMessage type="error" message={error} />}
      <ToolButton loading={loading} onClick={run}>Process Metadata Editor</ToolButton>
    </div>
  )
}
