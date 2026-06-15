'use client'

import { useState } from 'react'
import { FileDropzone } from '@/components/shared/file-dropzone'
import { ToolButton, ToolPanel, StatusMessage } from '@/components/shared/tool-ui'
import { downloadBlob } from '@/lib/utils'
import { stripMetadata } from '@/lib/pdf/helpers'

export function LegalVaultClient() {
  const [file, setFile] = useState<File | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [meta, setMeta] = useState<Record<string, string> | null>(null)

  async function run() {
    if (!file) return
    setLoading(true)
    setError(null)
    try {
      const { blob, before } = await stripMetadata(file)
      setMeta(before)
      downloadBlob(blob, 'legal-vault-clean.pdf')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">All processing happens in your browser. No uploads.</p>
      <FileDropzone onFiles={(f) => setFile(f[0] ?? null)} label="Drop PDF to strip metadata" />
      {meta && (
        <ToolPanel title="Metadata removed">
          <ul className="space-y-1 text-sm">{Object.entries(meta).map(([k,v]) => <li key={k}><strong>{k}:</strong> {v || '(empty)'}</li>)}</ul>
        </ToolPanel>
      )}
      {error && <StatusMessage type="error" message={error} />}
      <ToolButton loading={loading} onClick={run} disabled={!file}>Strip & Download</ToolButton>
    </div>
  )
}
