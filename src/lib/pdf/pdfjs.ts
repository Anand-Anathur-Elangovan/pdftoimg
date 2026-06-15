let workerReady = false

export async function getPdfJs() {
  const pdfjs = await import('pdfjs-dist')
  if (!workerReady && typeof window !== 'undefined') {
    pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`
    workerReady = true
  }
  return pdfjs
}

export async function extractTextFromPdf(file: File): Promise<{ pages: { page: number; text: string }[]; full: string }> {
  const pdfjs = await getPdfJs()
  const data = new Uint8Array(await file.arrayBuffer())
  const pdf = await pdfjs.getDocument({ data }).promise
  const pages: { page: number; text: string }[] = []
  let full = ''
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i)
    const content = await page.getTextContent()
    const text = content.items.map((item) => ('str' in item ? item.str : '')).join(' ')
    pages.push({ page: i, text })
    full += `\n\n--- Page ${i} ---\n\n${text}`
  }
  return { pages, full: full.trim() }
}

export async function pdfToImages(file: File, format: 'jpeg' | 'png' = 'jpeg', scale = 2): Promise<{ url: string; name: string }[]> {
  const pdfjs = await getPdfJs()
  const data = new Uint8Array(await file.arrayBuffer())
  const pdf = await pdfjs.getDocument({ data }).promise
  const results: { url: string; name: string }[] = []

  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i)
    const viewport = page.getViewport({ scale })
    const canvas = document.createElement('canvas')
    canvas.width = viewport.width
    canvas.height = viewport.height
    const ctx = canvas.getContext('2d')!
    await page.render({ canvasContext: ctx, viewport }).promise
    const mime = format === 'png' ? 'image/png' : 'image/jpeg'
    const url = canvas.toDataURL(mime, 0.92)
    results.push({ url, name: `page-${i}.${format === 'png' ? 'png' : 'jpg'}` })
  }
  return results
}

export async function getPageCount(file: File): Promise<number> {
  const pdfjs = await getPdfJs()
  const data = new Uint8Array(await file.arrayBuffer())
  const pdf = await pdfjs.getDocument({ data }).promise
  return pdf.numPages
}

export interface PdfPageThumb {
  page: number
  url: string
}

export async function getPdfPageThumbnails(
  file: File,
  scale = 0.35,
  maxPages = 60,
): Promise<{ pageCount: number; thumbs: PdfPageThumb[] }> {
  const pdfjs = await getPdfJs()
  const data = new Uint8Array(await file.arrayBuffer())
  const pdf = await pdfjs.getDocument({ data }).promise
  const limit = Math.min(pdf.numPages, maxPages)
  const thumbs: PdfPageThumb[] = []

  for (let i = 1; i <= limit; i++) {
    const page = await pdf.getPage(i)
    const viewport = page.getViewport({ scale })
    const canvas = document.createElement('canvas')
    canvas.width = viewport.width
    canvas.height = viewport.height
    const ctx = canvas.getContext('2d')!
    await page.render({ canvasContext: ctx, viewport }).promise
    thumbs.push({ page: i, url: canvas.toDataURL('image/jpeg', 0.75) })
  }

  return { pageCount: pdf.numPages, thumbs }
}
