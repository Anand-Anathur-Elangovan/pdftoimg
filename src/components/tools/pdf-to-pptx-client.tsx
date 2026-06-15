'use client'

import { useState } from 'react'
import { FileDropzone } from '@/components/shared/file-dropzone'
import { ToolButton, StatusMessage } from '@/components/shared/tool-ui'
import { pdfToPptxOnServer } from '@/lib/pdf/office-convert-client'
import { downloadBlob } from '@/lib/utils'

export function PdfToPptxClient() {
  const [files, setFiles] = useState<File[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function run() {
    if (!files.length) {
      setError('Please upload a PDF.')
      return
    }
    setLoading(true)
    setError(null)
    try {
      const blob = await pdfToPptxOnServer(files[0])
      const base = files[0].name.replace(/\.pdf$/i, '') || 'document'
      downloadBlob(blob, base + '.pptx')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Conversion failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-4">
      <FileDropzone
        onFiles={(f) => setFiles(f)}
        multiple={false}
        label="Drop PDF here"
        hint="Max 50 MB · converted to PPTX on server via Stirling-PDF (LibreOffice)"
      />
      {error && <StatusMessage type="error" message={error} />}
      <ToolButton loading={loading} onClick={run}>
        Convert to PowerPoint
      </ToolButton>
    </div>
  )
}
