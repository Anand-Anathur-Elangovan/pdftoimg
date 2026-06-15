'use client'

import { useState } from 'react'
import { FileDropzone } from '@/components/shared/file-dropzone'
import { ToolButton, ToolPanel, StatusMessage } from '@/components/shared/tool-ui'
import { downloadBlob } from '@/lib/utils'

export function MultiDocSynthesisClient() {
  const [files, setFiles] = useState<File[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [output, setOutput] = useState('')
  const [query, setQuery] = useState('')
  const [task, setTask] = useState('summarize')

  async function run() {
    if (!files.length) { setError('Please upload file(s).'); return }
    setLoading(true)
    setError(null)
    setOutput('')
    try {
      const form = new FormData()
      files.forEach(f => form.append('files', f))
      form.append('task', task)
      if (query) form.append('question', query)
      

      const endpoint = '/api/ai/multi-doc-synthesis'
      const res = await fetch(endpoint, { method: 'POST', body: form })
      
      if (endpoint.includes('multi-doc-synthesis') && res.ok && res.body) {
        const reader = res.body.getReader()
        const decoder = new TextDecoder()
        while (true) {
          const { done, value } = await reader.read()
          if (done) break
          for (const line of decoder.decode(value).split('\n')) {
            if (!line.startsWith('data: ')) continue
            try {
              const data = JSON.parse(line.slice(6))
              if (data.type === 'delta' && data.content) setOutput(o => o + data.content)
              if (data.type === 'error') throw new Error(data.message)
            } catch { /* skip */ }
          }
        }
        return
      }

      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Request failed')
      if (data.downloadUrl) {
        window.open(data.downloadUrl, '_blank')
      } else {
        setOutput(data.result ?? data.text ?? JSON.stringify(data, null, 2))
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'AI processing failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-4">
      <FileDropzone onFiles={setFiles} multiple={true} label="Upload PDF(s)" hint="Requires OpenAI API key · uses AI credits" />
      <ToolPanel title="Task">
        <select value={task} onChange={(e) => setTask(e.target.value)} className="w-full rounded-lg border px-3 py-2 text-sm">
          <option value="summarize">Summarize</option>
          <option value="compare">Compare</option>
          <option value="key-points">Key Points</option>
          <option value="qa">Q&A</option>
        </select>
      </ToolPanel>
      <ToolPanel title="Question / Query">
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Ask a question..." className="w-full rounded-lg border px-3 py-2 text-sm" />
      </ToolPanel>
      
      
      {error && <StatusMessage type="error" message={error} />}
      <ToolButton loading={loading} onClick={run}>Run Multi Doc Synthesis</ToolButton>
      {output && (
        <ToolPanel title="Result">
          <pre className="max-h-96 overflow-auto whitespace-pre-wrap text-sm">{output}</pre>
          <ToolButton variant="secondary" onClick={() => downloadBlob(new Blob([output], { type: 'text/plain' }), 'result.txt')}>Download</ToolButton>
        </ToolPanel>
      )}
    </div>
  )
}
