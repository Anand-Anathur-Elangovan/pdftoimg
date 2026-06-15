'use client'

import { useEffect, useState } from 'react'
import { InlineLoader } from '@/components/shared/tool-processing-overlay'
import { ToolPanel } from '@/components/shared/tool-ui'
import { getPdfPageThumbnails, type PdfPageThumb } from '@/lib/pdf/pdfjs'
import { cn } from '@/lib/utils'

interface PdfPagePickerProps {
  file: File | null
  selected: number[]
  onSelectedChange: (pages: number[]) => void
  order?: number[]
  onOrderChange?: (order: number[]) => void
  mode?: 'select' | 'reorder'
  className?: string
}

export function PdfPagePicker({
  file,
  selected,
  onSelectedChange,
  order,
  onOrderChange,
  mode = 'select',
  className,
}: PdfPagePickerProps) {
  const [loading, setLoading] = useState(false)
  const [pageCount, setPageCount] = useState(0)
  const [thumbs, setThumbs] = useState<PdfPageThumb[]>([])
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!file) {
      setThumbs([])
      setPageCount(0)
      setError(null)
      return
    }

    let cancelled = false
    setLoading(true)
    setError(null)

    getPdfPageThumbnails(file)
      .then(({ pageCount: total, thumbs: items }) => {
        if (cancelled) return
        setPageCount(total)
        setThumbs(items)
        if (mode === 'select') {
          onSelectedChange(Array.from({ length: total }, (_, i) => i + 1))
        }
        if (mode === 'reorder' && onOrderChange) {
          onOrderChange(Array.from({ length: total }, (_, i) => i + 1))
        }
      })
      .catch((e) => {
        if (!cancelled) setError(e instanceof Error ? e.message : 'Could not load PDF preview')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [file, mode])

  function togglePage(page: number) {
    if (selected.includes(page)) {
      onSelectedChange(selected.filter((p) => p !== page))
    } else {
      onSelectedChange([...selected, page].sort((a, b) => a - b))
    }
  }

  function selectAll() {
    onSelectedChange(Array.from({ length: pageCount }, (_, i) => i + 1))
  }

  function selectNone() {
    onSelectedChange([])
  }

  function moveInOrder(page: number, direction: -1 | 1) {
    if (!order || !onOrderChange) return
    const idx = order.indexOf(page)
    const target = idx + direction
    if (target < 0 || target >= order.length) return
    const next = [...order]
    ;[next[idx], next[target]] = [next[target], next[idx]]
    onOrderChange(next)
  }

  if (!file) return null

  if (loading) {
    return (
      <ToolPanel title="PDF preview">
        <InlineLoader label="Loading page previews…" />
      </ToolPanel>
    )
  }

  if (error) {
    return (
      <ToolPanel title="PDF preview">
        <p className="text-sm text-destructive">{error}</p>
      </ToolPanel>
    )
  }

  const displayOrder = mode === 'reorder' && order ? order : thumbs.map((t) => t.page)

  return (
    <ToolPanel
      title={mode === 'reorder' ? 'Drag order — use arrows to reorder pages' : 'Select pages'}
      className={className}
    >
      <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
        <span>{pageCount} page{pageCount !== 1 ? 's' : ''}</span>
        {mode === 'select' && (
          <>
            <button type="button" className="text-primary hover:underline" onClick={selectAll}>
              Select all
            </button>
            <button type="button" className="text-primary hover:underline" onClick={selectNone}>
              Clear
            </button>
            <span className="ml-auto">{selected.length} selected</span>
          </>
        )}
      </div>

      {pageCount > thumbs.length && (
        <p className="text-xs text-amber-600 dark:text-amber-400">
          Showing first {thumbs.length} of {pageCount} pages in preview.
        </p>
      )}

      <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5">
        {displayOrder.map((pageNum) => {
          const thumb = thumbs.find((t) => t.page === pageNum)
          const isSelected = selected.includes(pageNum)
          return (
            <div key={pageNum} className="space-y-1">
              <button
                type="button"
                onClick={() => mode === 'select' && togglePage(pageNum)}
                className={cn(
                  'relative w-full overflow-hidden rounded-lg border-2 transition-all',
                  mode === 'select' && 'cursor-pointer hover:border-primary/60',
                  mode === 'select' && isSelected
                    ? 'border-primary ring-2 ring-primary/30'
                    : 'border-muted',
                  mode === 'reorder' && 'cursor-default',
                )}
              >
                {thumb ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={thumb.url} alt={'Page ' + pageNum} className="aspect-[3/4] w-full object-cover bg-white" />
                ) : (
                  <div className="flex aspect-[3/4] items-center justify-center bg-muted text-xs">Page {pageNum}</div>
                )}
                <span className="absolute bottom-1 left-1 rounded bg-black/60 px-1.5 py-0.5 text-[10px] font-medium text-white">
                  {pageNum}
                </span>
              </button>
              {mode === 'reorder' && onOrderChange && (
                <div className="flex justify-center gap-1">
                  <button
                    type="button"
                    aria-label={'Move page ' + pageNum + ' left'}
                    onClick={() => moveInOrder(pageNum, -1)}
                    className="rounded border px-2 py-0.5 text-xs hover:bg-muted"
                  >
                    ←
                  </button>
                  <button
                    type="button"
                    aria-label={'Move page ' + pageNum + ' right'}
                    onClick={() => moveInOrder(pageNum, 1)}
                    className="rounded border px-2 py-0.5 text-xs hover:bg-muted"
                  >
                    →
                  </button>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </ToolPanel>
  )
}
