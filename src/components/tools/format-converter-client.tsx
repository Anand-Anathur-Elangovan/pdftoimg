'use client'

import { useState, useRef } from 'react'
import { FileDropzone } from '@/components/shared/file-dropzone'
import { ToolButton, ToolPanel, StatusMessage } from '@/components/shared/tool-ui'
import { downloadBlob } from '@/lib/utils'
import { processImageTool } from '@/lib/tools/processors'

export function FormatConverterClient() {
  const [files, setFiles] = useState<File[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [options, setOptions] = useState<Record<string, string | number>>({ quality: 0.8, text: '', scale: 2 })
  const canvasRef = useRef<HTMLCanvasElement>(null)

  async function run() {
    if (!files.length) { setError('Please upload an image.'); return }
    setLoading(true)
    setError(null)
    try {
      const result = await processImageTool('format-converter', files[0], options, canvasRef.current)
      if (result.preview) setPreview(result.preview)
      if (result.blob) downloadBlob(result.blob, result.filename ?? 'format-converter-output.png')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Processing failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-4">
      <FileDropzone
        onFiles={setFiles}
        accept={{ 'image/*': ['.png', '.jpg', '.jpeg', '.webp', '.gif', '.svg'] }}
        label="Drop image here"
        hint="Processed locally in your browser"
      />
      
      <ToolPanel title="Quality">
        <input type="range" min={0.1} max={1} step={0.05} value={Number(options.quality)} onChange={(e) => setOptions(o => ({ ...o, quality: parseFloat(e.target.value) }))} className="w-full" />
      </ToolPanel>
      
      
      <canvas ref={canvasRef} className="hidden" />
      {preview && <img src={preview} alt="Preview" className="max-h-64 rounded-lg border" />}
      {error && <StatusMessage type="error" message={error} />}
      <ToolButton loading={loading} onClick={run}>Process Format Converter</ToolButton>
    </div>
  )
}
