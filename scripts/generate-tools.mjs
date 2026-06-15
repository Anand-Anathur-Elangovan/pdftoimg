import fs from 'fs'
import path from 'path'

const toolsDir = path.join(process.cwd(), 'src/components/tools')
fs.mkdirSync(toolsDir, { recursive: true })

const pdfSlugs = new Set([
  'merge-pdf','split-pdf','rotate-pdf','reorder-pdf','protect-pdf','unlock-pdf',
  'watermark-pdf','repair-pdf','flatten-pdf','compress-pdf','redact-pdf','edit-pdf',
  'sign-pdf','page-numbering','header-footer','metadata-editor','bookmarks-pdf',
  'form-creator','batch-pdf','pdf-diff','jpg-to-pdf','pdf-to-jpg','pdf-to-word',
  'pdf-to-excel','pdf-to-pptx','pdf-to-html','pdf-to-markdown','pdf-to-pdfa',
  'excel-to-pdf','extract-images','extract-text','ocr-pdf',
])

const imageSlugs = new Set([
  'compress-image','crop-image','resize-image','upscale-image','watermark-image',
  'rotate-image','format-converter','qr-code','favicon-generator','collage-maker',
  'gif-maker','photo-filters','color-picker','exif-viewer','html-to-image',
  'memo-generator','image-annotation','svg-to-png','remove-background','blur-face',
  'image-to-pdf',
])

const aiSlugs = new Set([
  'chat-pdf','multi-doc-synthesis','semantic-search','smart-redaction',
  'translate-pdf','smart-fill','ai-cleanup',
])

function componentName(slug) {
  return slug.split('-').map(s => s.charAt(0).toUpperCase() + s.slice(1)).join('') + 'Client'
}

function pdfClient(slug, name) {
  const cn = componentName(slug)
  return `'use client'

import { useState } from 'react'
import { FileDropzone } from '@/components/shared/file-dropzone'
import { ToolButton, ToolPanel, StatusMessage } from '@/components/shared/tool-ui'
import { downloadBlob } from '@/lib/utils'
import { processPdfTool } from '@/lib/tools/processors'

export function ${cn}() {
  const [files, setFiles] = useState<File[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [extra, setExtra] = useState('')

  async function run() {
    if (!files.length) { setError('Please upload a file.'); return }
    setLoading(true)
    setError(null)
    try {
      const blob = await processPdfTool('${slug}', files, { extra })
      downloadBlob(blob, '${slug}-output.pdf')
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
        multiple={${slug === 'merge-pdf' || slug === 'jpg-to-pdf' || slug === 'batch-pdf'}}
        label="Drop PDF file(s) here"
        hint="Max 50 MB per file · processed in your browser"
      />
      ${slug === 'protect-pdf' || slug === 'unlock-pdf' ? `<ToolPanel title="Password">
        <input
          type="password"
          value={extra}
          onChange={(e) => setExtra(e.target.value)}
          placeholder="Enter password"
          className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
        />
      </ToolPanel>` : ''}
      ${slug === 'watermark-pdf' || slug === 'header-footer' ? `<ToolPanel title="Text">
        <input
          value={extra}
          onChange={(e) => setExtra(e.target.value)}
          placeholder="Enter text"
          className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
        />
      </ToolPanel>` : ''}
      ${slug === 'split-pdf' ? `<ToolPanel title="Page ranges">
        <input
          value={extra}
          onChange={(e) => setExtra(e.target.value)}
          placeholder="e.g. 1-3, 5, 7-10"
          className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
        />
      </ToolPanel>` : ''}
      ${slug === 'rotate-pdf' ? `<ToolPanel title="Rotation">
        <select value={extra || '90'} onChange={(e) => setExtra(e.target.value)} className="w-full rounded-lg border bg-background px-3 py-2 text-sm">
          <option value="90">90°</option>
          <option value="180">180°</option>
          <option value="270">270°</option>
        </select>
      </ToolPanel>` : ''}
      ${slug === 'redact-pdf' ? `<ToolPanel title="Text to redact">
        <input
          value={extra}
          onChange={(e) => setExtra(e.target.value)}
          placeholder="Word or phrase to black out"
          className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
        />
      </ToolPanel>` : ''}
      {error && <StatusMessage type="error" message={error} />}
      <ToolButton loading={loading} onClick={run}>Process ${name}</ToolButton>
    </div>
  )
}
`
}

function imageClient(slug, name) {
  const cn = componentName(slug)
  return `'use client'

import { useState, useRef } from 'react'
import { FileDropzone } from '@/components/shared/file-dropzone'
import { ToolButton, ToolPanel, StatusMessage } from '@/components/shared/tool-ui'
import { downloadBlob } from '@/lib/utils'
import { processImageTool } from '@/lib/tools/processors'

export function ${cn}() {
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
      const result = await processImageTool('${slug}', files[0], options, canvasRef.current)
      if (result.preview) setPreview(result.preview)
      if (result.blob) downloadBlob(result.blob, result.filename ?? '${slug}-output.png')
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
      ${slug === 'watermark-image' || slug === 'memo-generator' ? `<ToolPanel title="Text">
        <input value={String(options.text ?? '')} onChange={(e) => setOptions(o => ({ ...o, text: e.target.value }))} placeholder="Enter text" className="w-full rounded-lg border px-3 py-2 text-sm" />
      </ToolPanel>` : ''}
      ${slug === 'compress-image' || slug === 'format-converter' ? `<ToolPanel title="Quality">
        <input type="range" min={0.1} max={1} step={0.05} value={Number(options.quality)} onChange={(e) => setOptions(o => ({ ...o, quality: parseFloat(e.target.value) }))} className="w-full" />
      </ToolPanel>` : ''}
      ${slug === 'resize-image' || slug === 'upscale-image' ? `<ToolPanel title="Scale">
        <input type="number" min={1} max={400} value={Number(options.scale)} onChange={(e) => setOptions(o => ({ ...o, scale: parseInt(e.target.value) || 2 }))} className="w-full rounded-lg border px-3 py-2 text-sm" />
      </ToolPanel>` : ''}
      ${slug === 'qr-code' ? `<ToolPanel title="URL or text">
        <input value={String(options.text ?? '')} onChange={(e) => setOptions(o => ({ ...o, text: e.target.value }))} placeholder="https://..." className="w-full rounded-lg border px-3 py-2 text-sm" />
      </ToolPanel>` : ''}
      <canvas ref={canvasRef} className="hidden" />
      {preview && <img src={preview} alt="Preview" className="max-h-64 rounded-lg border" />}
      {error && <StatusMessage type="error" message={error} />}
      <ToolButton loading={loading} onClick={run}>Process ${name}</ToolButton>
    </div>
  )
}
`
}

function aiClient(slug, name) {
  const cn = componentName(slug)
  const multi = slug === 'multi-doc-synthesis' || slug === 'semantic-search'
  return `'use client'

import { useState } from 'react'
import { FileDropzone } from '@/components/shared/file-dropzone'
import { ToolButton, ToolPanel, StatusMessage } from '@/components/shared/tool-ui'
import { downloadBlob } from '@/lib/utils'

export function ${cn}() {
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
      ${slug === 'semantic-search' ? `form.append('query', query)` : ''}

      const endpoint = '/api/ai/${slug === 'smart-fill' ? 'smart-fill' : slug === 'translate-pdf' ? 'translate-pdf' : slug}'
      const res = await fetch(endpoint, { method: 'POST', body: form })
      
      if (endpoint.includes('multi-doc-synthesis') && res.ok && res.body) {
        const reader = res.body.getReader()
        const decoder = new TextDecoder()
        while (true) {
          const { done, value } = await reader.read()
          if (done) break
          for (const line of decoder.decode(value).split('\\n')) {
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
      <FileDropzone onFiles={setFiles} multiple={${multi}} label="Upload PDF(s)" hint="Requires OpenAI API key · uses AI credits" />
      ${slug === 'multi-doc-synthesis' ? `<ToolPanel title="Task">
        <select value={task} onChange={(e) => setTask(e.target.value)} className="w-full rounded-lg border px-3 py-2 text-sm">
          <option value="summarize">Summarize</option>
          <option value="compare">Compare</option>
          <option value="key-points">Key Points</option>
          <option value="qa">Q&A</option>
        </select>
      </ToolPanel>` : ''}
      ${slug === 'multi-doc-synthesis' || slug === 'chat-pdf' || slug === 'semantic-search' ? `<ToolPanel title="Question / Query">
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Ask a question..." className="w-full rounded-lg border px-3 py-2 text-sm" />
      </ToolPanel>` : ''}
      ${slug === 'translate-pdf' ? `<ToolPanel title="Target language">
        <select value={query || 'Spanish'} onChange={(e) => setQuery(e.target.value)} className="w-full rounded-lg border px-3 py-2 text-sm">
          ${['Spanish','French','German','Portuguese','Italian','Japanese','Korean','Chinese (Simplified)','Arabic','Hindi'].map(l => `<option>${l}</option>`).join('')}
        </select>
      </ToolPanel>` : ''}
      ${slug === 'smart-fill' ? `<ToolPanel title="Your data">
        <textarea value={query} onChange={(e) => setQuery(e.target.value)} rows={5} placeholder="Paste your info to fill the form..." className="w-full rounded-lg border px-3 py-2 text-sm" />
      </ToolPanel>` : ''}
      {error && <StatusMessage type="error" message={error} />}
      <ToolButton loading={loading} onClick={run}>Run ${name}</ToolButton>
      {output && (
        <ToolPanel title="Result">
          <pre className="max-h-96 overflow-auto whitespace-pre-wrap text-sm">{output}</pre>
          <ToolButton variant="secondary" onClick={() => downloadBlob(new Blob([output], { type: 'text/plain' }), 'result.txt')}>Download</ToolButton>
        </ToolPanel>
      )}
    </div>
  )
}
`
}

function vaultClient() {
  return `'use client'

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
`
}

// Read registry slugs from a hardcoded list matching registry.ts
const allSlugs = [...pdfSlugs, ...imageSlugs, ...aiSlugs, 'legal-vault']
const exports = []

for (const slug of allSlugs) {
  let content
  const name = slug.split('-').map(s => s.charAt(0).toUpperCase() + s.slice(1)).join(' ')
  if (slug === 'legal-vault') content = vaultClient()
  else if (aiSlugs.has(slug)) content = aiClient(slug, name)
  else if (imageSlugs.has(slug)) content = imageClient(slug, name)
  else content = pdfClient(slug, name)

  const file = path.join(toolsDir, `${slug}-client.tsx`)
  fs.writeFileSync(file, content)
  exports.push(`export { ${componentName(slug)} } from './${slug}-client'`)
}

fs.writeFileSync(path.join(toolsDir, 'index.ts'), exports.join('\n') + '\n')
console.log('Generated', allSlugs.length, 'tool clients')
