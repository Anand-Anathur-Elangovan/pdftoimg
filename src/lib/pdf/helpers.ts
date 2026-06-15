import { PDFDocument, StandardFonts, rgb, degrees, type PDFPage } from 'pdf-lib'

export async function loadPdfFromFile(file: File) {
  const bytes = await file.arrayBuffer()
  return PDFDocument.load(bytes, { ignoreEncryption: true })
}

export async function savePdf(doc: PDFDocument, filename: string) {
  const bytes = await doc.save()
  return new Blob([bytes.buffer as ArrayBuffer], { type: 'application/pdf' })
}

export async function mergePdfs(files: File[]): Promise<Blob> {
  const merged = await PDFDocument.create()
  for (const file of files) {
    const src = await loadPdfFromFile(file)
    const pages = await merged.copyPages(src, src.getPageIndices())
    pages.forEach((p) => merged.addPage(p))
  }
  return savePdf(merged, 'merged.pdf')
}

export async function splitPdf(file: File, ranges: string): Promise<Blob[]> {
  const src = await loadPdfFromFile(file)
  const total = src.getPageCount()
  const blobs: Blob[] = []

  const parsePages = (input: string): number[] => {
    const pages = new Set<number>()
    for (const part of input.split(',').map((s) => s.trim())) {
      if (part.includes('-')) {
        const [a, b] = part.split('-').map(Number)
        for (let i = a; i <= b; i++) pages.add(i)
      } else {
        pages.add(Number(part))
      }
    }
    return [...pages].filter((n) => n >= 1 && n <= total).sort((a, b) => a - b)
  }

  const indices = parsePages(ranges || `1-${total}`)
  const out = await PDFDocument.create()
  const copied = await out.copyPages(
    src,
    indices.map((n) => n - 1),
  )
  copied.forEach((p) => out.addPage(p))
  blobs.push(await savePdf(out, 'split.pdf'))
  return blobs
}

export async function rotatePdf(file: File, angle: 90 | 180 | 270): Promise<Blob> {
  const doc = await loadPdfFromFile(file)
  doc.getPages().forEach((page) => {
    const current = page.getRotation().angle
    page.setRotation(degrees(current + angle))
  })
  return savePdf(doc, 'rotated.pdf')
}

export async function watermarkPdf(file: File, text: string): Promise<Blob> {
  const doc = await loadPdfFromFile(file)
  const font = await doc.embedFont(StandardFonts.Helvetica)
  doc.getPages().forEach((page) => {
    const { width, height } = page.getSize()
    page.drawText(text, {
      x: width / 2 - text.length * 4,
      y: height / 2,
      size: 48,
      font,
      color: rgb(0.7, 0.7, 0.7),
      opacity: 0.3,
      rotate: degrees(45),
    })
  })
  return savePdf(doc, 'watermarked.pdf')
}

export async function repairPdf(file: File): Promise<Blob> {
  const bytes = await file.arrayBuffer()
  const doc = await PDFDocument.load(bytes, { ignoreEncryption: true, updateMetadata: true })
  return savePdf(doc, 'repaired.pdf')
}

export async function addPageNumbers(file: File): Promise<Blob> {
  const doc = await loadPdfFromFile(file)
  const font = await doc.embedFont(StandardFonts.Helvetica)
  const pages = doc.getPages()
  pages.forEach((page, i) => {
    const { width } = page.getSize()
    page.drawText(`${i + 1} / ${pages.length}`, {
      x: width / 2 - 20,
      y: 20,
      size: 10,
      font,
      color: rgb(0.3, 0.3, 0.3),
    })
  })
  return savePdf(doc, 'numbered.pdf')
}

export async function imagesToPdf(files: File[]): Promise<Blob> {
  const doc = await PDFDocument.create()
  for (const file of files) {
    const bytes = await file.arrayBuffer()
    let image
    if (file.type === 'image/png') image = await doc.embedPng(bytes)
    else image = await doc.embedJpg(bytes)
    const page = doc.addPage([image.width, image.height])
    page.drawImage(image, { x: 0, y: 0, width: image.width, height: image.height })
  }
  return savePdf(doc, 'images.pdf')
}

export async function stripMetadata(file: File): Promise<{ blob: Blob; before: Record<string, string> }> {
  const doc = await loadPdfFromFile(file)
  const before = {
    title: doc.getTitle() ?? '',
    author: doc.getAuthor() ?? '',
    subject: doc.getSubject() ?? '',
    creator: doc.getCreator() ?? '',
    producer: doc.getProducer() ?? '',
  }
  doc.setTitle('')
  doc.setAuthor('')
  doc.setSubject('')
  doc.setCreator('')
  doc.setProducer('')
  doc.setKeywords([])
  return { blob: await savePdf(doc, 'stripped.pdf'), before }
}

export async function drawOnPage(page: PDFPage, fn: (page: PDFPage) => void) {
  fn(page)
}
