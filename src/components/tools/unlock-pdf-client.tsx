'use client'

import { useState } from 'react'
import { FileDropzone } from '@/components/shared/file-dropzone'
import { ToolButton, ToolPanel, StatusMessage } from '@/components/shared/tool-ui'
import { unlockPdfOnServer } from '@/lib/pdf/encryption-client'
import { downloadBlob } from '@/lib/utils'

export function UnlockPdfClient() {
  const [files, setFiles] = useState<File[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [password, setPassword] = useState('')

  async function run() {
    if (!files.length) {
      setError('Please upload a file.')
      return
    }
    if (!password.trim()) {
      setError('Password is required.')
      return
    }
    setLoading(true)
    setError(null)
    try {
      const blob = await unlockPdfOnServer(files[0], password)
      downloadBlob(blob, 'unlocked.pdf')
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
        label="Drop encrypted PDF here"
        hint="Max 50 MB · decrypted on server (qpdf fallback for third-party PDFs)"
      />
      <ToolPanel title="Password">
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Enter PDF password"
          className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
        />
      </ToolPanel>
      {error && <StatusMessage type="error" message={error} />}
      <ToolButton loading={loading} onClick={run}>
        Unlock PDF
      </ToolButton>
    </div>
  )
}
