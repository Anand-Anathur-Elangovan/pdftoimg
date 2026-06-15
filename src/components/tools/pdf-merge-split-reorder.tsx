'use client'

import { useState } from 'react'
import { PdfPagePicker } from '@/components/shared/pdf-page-picker'
import { ToolPanel } from '@/components/shared/tool-ui'
import { ToolWorkspace } from '@/components/shared/tool-workspace'
import { useToolRunner } from '@/hooks/use-tool-runner'
import { processPdfTool } from '@/lib/tools/processors'
import { downloadBlob } from '@/lib/utils'

type SplitMode = 'extract' | 'all-pages' | 'custom'

export function MergePdfClient() {
  const [files, setFiles] = useState<File[]>([])
  const { loading, error, success, run } = useToolRunner()

  async function handleRun() {
    await run(async () => {
      if (files.length < 2) throw new Error('Add at least 2 PDF files to merge.')
      const blob = await processPdfTool('merge-pdf', files)
      const name = files[0].name.replace(/\.pdf$/i, '') + '-merged.pdf'
      downloadBlob(blob, name)
    })
  }

  return (
    <ToolWorkspace
      files={files}
      onFilesChange={setFiles}
      loading={loading}
      loadingMessage="Merging PDFs…"
      error={error}
      success={success}
      onRun={handleRun}
      runLabel="Merge PDFs"
      runDisabled={files.length < 2}
      multiple
      appendOnDrop
      reorderable
      dropzoneLabel="Drop PDF files here to merge"
      dropzoneHint="Add 2 or more PDFs · drag order matters · max 50 MB each"
    />
  )
}

export function SplitPdfClient() {
  const [files, setFiles] = useState<File[]>([])
  const [mode, setMode] = useState<SplitMode>('extract')
  const [selectedPages, setSelectedPages] = useState<number[]>([])
  const [customRange, setCustomRange] = useState('')
  const { loading, error, success, run } = useToolRunner()
  const file = files[0] ?? null

  async function handleRun() {
    await run(async () => {
      if (!file) throw new Error('Upload a PDF first.')
      let extra = ''
      let filename = file.name.replace(/\.pdf$/i, '') + '-split.pdf'

      if (mode === 'all-pages') {
        extra = 'all-pages'
        filename = file.name.replace(/\.pdf$/i, '') + '-pages.zip'
      } else if (mode === 'custom') {
        extra = customRange.trim()
        if (!extra) throw new Error('Enter page ranges (e.g. 1-3, 5, 7-10)')
      } else {
        if (!selectedPages.length) throw new Error('Select at least one page.')
        extra = selectedPages.join(',')
        filename = file.name.replace(/\.pdf$/i, '') + '-extract.pdf'
      }

      const blob = await processPdfTool('split-pdf', [file], { extra })
      downloadBlob(blob, filename)
    })
  }

  return (
    <ToolWorkspace
      files={files}
      onFilesChange={(f) => {
        setFiles(f)
        setSelectedPages([])
        setCustomRange('')
      }}
      loading={loading}
      loadingMessage="Splitting PDF…"
      error={error}
      success={success}
      onRun={handleRun}
      runLabel={mode === 'all-pages' ? 'Split into separate files' : 'Download selected pages'}
      multiple={false}
      dropzoneLabel="Drop a PDF to split"
      dropzoneHint="Max 50 MB · preview pages after upload"
    >
      {file && (
        <>
          <ToolPanel title="Split mode">
            <div className="grid gap-2 sm:grid-cols-3">
              {(
                [
                  ['extract', 'Extract pages', 'Pick pages visually'],
                  ['all-pages', 'Every page', 'One PDF per page (ZIP)'],
                  ['custom', 'Custom range', 'Type ranges manually'],
                ] as const
              ).map(([value, label, hint]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setMode(value)}
                  className={
                    'rounded-lg border p-3 text-left text-sm transition-colors ' +
                    (mode === value ? 'border-primary bg-primary/10' : 'hover:bg-muted')
                  }
                >
                  <span className="font-semibold">{label}</span>
                  <span className="mt-0.5 block text-xs text-muted-foreground">{hint}</span>
                </button>
              ))}
            </div>
          </ToolPanel>

          {mode === 'extract' && (
            <PdfPagePicker
              file={file}
              selected={selectedPages}
              onSelectedChange={setSelectedPages}
              mode="select"
            />
          )}

          {mode === 'custom' && (
            <ToolPanel title="Page ranges">
              <input
                value={customRange}
                onChange={(e) => setCustomRange(e.target.value)}
                placeholder="e.g. 1-3, 5, 7-10"
                className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
              />
              <p className="text-xs text-muted-foreground">
                Creates one PDF containing only those pages.
              </p>
            </ToolPanel>
          )}

          {mode === 'all-pages' && file && (
            <ToolPanel title="Output">
              <p className="text-sm text-muted-foreground">
                Each page will be saved as a separate PDF inside a ZIP file.
              </p>
            </ToolPanel>
          )}
        </>
      )}
    </ToolWorkspace>
  )
}

export function ReorderPdfClient() {
  const [files, setFiles] = useState<File[]>([])
  const [pageOrder, setPageOrder] = useState<number[]>([])
  const { loading, error, success, run } = useToolRunner()
  const file = files[0] ?? null

  async function handleRun() {
    await run(async () => {
      if (!file) throw new Error('Upload a PDF first.')
      if (!pageOrder.length) throw new Error('Wait for page preview to load.')
      const blob = await processPdfTool('reorder-pdf', [file], { extra: pageOrder.join(',') })
      downloadBlob(blob, file.name.replace(/\.pdf$/i, '') + '-reordered.pdf')
    })
  }

  return (
    <ToolWorkspace
      files={files}
      onFilesChange={(f) => {
        setFiles(f)
        setPageOrder([])
      }}
      loading={loading}
      loadingMessage="Reordering pages…"
      error={error}
      success={success}
      onRun={handleRun}
      runLabel="Save reordered PDF"
      dropzoneLabel="Drop a PDF to reorder pages"
    >
      {file && (
        <PdfPagePicker
          file={file}
          selected={[]}
          onSelectedChange={() => {}}
          order={pageOrder}
          onOrderChange={setPageOrder}
          mode="reorder"
        />
      )}
    </ToolWorkspace>
  )
}
