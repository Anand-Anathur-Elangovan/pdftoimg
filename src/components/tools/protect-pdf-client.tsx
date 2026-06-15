'use client'

import { useState } from 'react'
import { FileDropzone } from '@/components/shared/file-dropzone'
import { ToolButton, ToolPanel, StatusMessage } from '@/components/shared/tool-ui'
import { protectPdfOnServer } from '@/lib/pdf/encryption-client'
import { downloadBlob } from '@/lib/utils'

export function ProtectPdfClient() {
  const [files, setFiles] = useState<File[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [password, setPassword] = useState('')
  const [ownerPassword, setOwnerPassword] = useState('')

  async function run() {
    if (!files.length) {
      setError('Please upload a file.')
      return
    }
    if (!password.trim()) {
      setError('User password is required.')
      return
    }
    setLoading(true)
    setError(null)
    try {
      const blob = await protectPdfOnServer(
        files[0],
        password,
        ownerPassword.trim() || undefined,
      )
      downloadBlob(blob, 'protected.pdf')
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
        label="Drop PDF file here"
        hint="Max 50 MB · AES-256 encryption on server"
      />
      <ToolPanel title="User password (required to open)">
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Enter password"
          className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
        />
      </ToolPanel>
      <ToolPanel title="Owner password (optional, for permissions)">
        <input
          type="password"
          value={ownerPassword}
          onChange={(e) => setOwnerPassword(e.target.value)}
          placeholder="Defaults to user password"
          className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
        />
      </ToolPanel>
      {error && <StatusMessage type="error" message={error} />}
      <ToolButton loading={loading} onClick={run}>
        Protect PDF
      </ToolButton>
    </div>
  )
}
