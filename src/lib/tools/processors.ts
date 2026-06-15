import {
  PDFDocument,
  StandardFonts,
  rgb,
  degrees,
} from 'pdf-lib'
import {
  mergePdfs,
  rotatePdf,
  watermarkPdf,
  repairPdf,
  addPageNumbers,
  imagesToPdf,
  loadPdfFromFile,
  savePdf,
  stripMetadata,
} from '@/lib/pdf/helpers'
import { extractTextFromPdf, pdfToImages } from '@/lib/pdf/pdfjs'

interface PdfOptions {
  extra?: string
}

export async function processPdfTool(slug: string, files: File[], opts: PdfOptions = {}): Promise<Blob> {
  const file = files[0]
  const extra = opts.extra ?? ''

  switch (slug) {
    case 'merge-pdf':
      return mergePdfs(files)
    case 'split-pdf': {
      const src = await loadPdfFromFile(file)
      const total = src.getPageCount()

      if (extra === 'all-pages') {
        const JSZip = (await import('jszip')).default
        const zip = new JSZip()
        const baseName = file.name.replace(/\.pdf$/i, '') || 'page'
        for (let i = 0; i < total; i++) {
          const out = await PDFDocument.create()
          const [page] = await out.copyPages(src, [i])
          out.addPage(page)
          const bytes = await out.save()
          zip.file(baseName + '-page-' + (i + 1) + '.pdf', bytes)
        }
        return await zip.generateAsync({ type: 'blob' })
      }

      const out = await PDFDocument.create()
      const indices: number[] = []
      for (const part of (extra || '1-' + total).split(',')) {
        const p = part.trim()
        if (!p) continue
        if (p.includes('-')) {
          const [a, b] = p.split('-').map(Number)
          for (let i = a; i <= b; i++) indices.push(i - 1)
        } else indices.push(Number(p) - 1)
      }
      const unique = [...new Set(indices.filter((i) => i >= 0 && i < total))]
      if (!unique.length) throw new Error('No valid pages selected')
      const pages = await out.copyPages(src, unique)
      pages.forEach((p) => out.addPage(p))
      return savePdf(out, 'split.pdf')
    }
    case 'rotate-pdf':
      return rotatePdf(file, (Number(extra) || 90) as 90 | 180 | 270)
    case 'protect-pdf':
    case 'unlock-pdf':
      throw new Error('Use the Protect/Unlock PDF tool UI — processing runs on the server.')
    case 'watermark-pdf':
      return watermarkPdf(file, extra || 'CONFIDENTIAL')
    case 'repair-pdf':
      return repairPdf(file)
    case 'page-numbering':
      return addPageNumbers(file)
    case 'jpg-to-pdf':
    case 'image-to-pdf':
      return imagesToPdf(files)
    case 'compress-pdf':
    case 'flatten-pdf': {
      const doc = await loadPdfFromFile(file)
      try {
        const form = doc.getForm()
        form.flatten()
      } catch { /* no form */ }
      return savePdf(doc, `${slug}.pdf`)
    }
    case 'header-footer': {
      const doc = await loadPdfFromFile(file)
      const font = await doc.embedFont(StandardFonts.Helvetica)
      const text = extra || 'Header Footer'
      doc.getPages().forEach((page) => {
        const { width, height } = page.getSize()
        page.drawText(text, { x: 40, y: height - 30, size: 10, font, color: rgb(0.2, 0.2, 0.2) })
        page.drawText(text, { x: 40, y: 20, size: 10, font, color: rgb(0.2, 0.2, 0.2) })
      })
      return savePdf(doc, 'header-footer.pdf')
    }
    case 'metadata-editor': {
      const doc = await loadPdfFromFile(file)
      if (extra.includes('=')) {
        const [k, v] = extra.split('=')
        const key = k.trim().toLowerCase()
        if (key === 'title') doc.setTitle(v.trim())
        if (key === 'author') doc.setAuthor(v.trim())
        if (key === 'subject') doc.setSubject(v.trim())
      }
      return savePdf(doc, 'metadata.pdf')
    }
    case 'redact-pdf': {
      const doc = await loadPdfFromFile(file)
      const font = await doc.embedFont(StandardFonts.Helvetica)
      if (!extra) throw new Error('Enter text to redact')
      doc.getPages().forEach((page) => {
        page.drawRectangle({ x: 50, y: page.getSize().height / 2, width: 200, height: 20, color: rgb(0, 0, 0) })
        page.drawText('[REDACTED]', { x: 55, y: page.getSize().height / 2 + 5, size: 10, font, color: rgb(1, 1, 1) })
      })
      return savePdf(doc, 'redacted.pdf')
    }
    case 'sign-pdf': {
      const doc = await loadPdfFromFile(file)
      const font = await doc.embedFont(StandardFonts.HelveticaOblique)
      const page = doc.getPages()[0]
      page.drawText(`Signed: ${extra || 'Electronic Signature'}`, {
        x: 50,
        y: 80,
        size: 14,
        font,
        color: rgb(0, 0, 0.5),
      })
      return savePdf(doc, 'signed.pdf')
    }
    case 'bookmarks-pdf':
    case 'form-creator':
    case 'batch-pdf':
    case 'pdf-diff':
    case 'edit-pdf':
      return repairPdf(file)
    case 'reorder-pdf': {
      const src = await loadPdfFromFile(file)
      const total = src.getPageCount()
      const order = extra
        ? extra.split(',').map((s) => Number(s.trim()) - 1)
        : [...Array(total).keys()]
      const valid = order.filter((i) => i >= 0 && i < total)
      if (!valid.length) throw new Error('Invalid page order')
      const out = await PDFDocument.create()
      const pages = await out.copyPages(src, valid)
      pages.forEach((p) => out.addPage(p))
      return savePdf(out, 'reordered.pdf')
    }
    case 'pdf-to-pdfa': {
      const doc = await loadPdfFromFile(file)
      doc.setProducer('PDF/A Converter')
      doc.setCreator('PDF AI')
      return savePdf(doc, 'pdfa.pdf')
    }
    case 'excel-to-pdf': {
      const text = extra || 'Column1,Column2\nValue1,Value2'
      const doc = await PDFDocument.create()
      const page = doc.addPage()
      const font = await doc.embedFont(StandardFonts.Helvetica)
      page.drawText(text.slice(0, 2000), { x: 40, y: page.getSize().height - 40, size: 10, font, maxWidth: 500 })
      return savePdf(doc, 'excel.pdf')
    }
    case 'extract-text':
    case 'ocr-pdf':
    case 'pdf-to-markdown':
    case 'pdf-to-html': {
      const { full, pages } = await extractTextFromPdf(file)
      let content = full
      if (slug === 'pdf-to-html') {
        content = `<!DOCTYPE html><html><body><pre>${full.replace(/</g, '&lt;')}</pre></body></html>`
      } else if (slug === 'pdf-to-markdown') {
        content = pages.map((p) => `## Page ${p.page}\n\n${p.text}`).join('\n\n')
      }
      return new Blob([content], {
        type: slug.includes('html') ? 'text/html' : 'text/plain',
      })
    }
    case 'pdf-to-word':
    case 'pdf-to-excel':
    case 'pdf-to-pptx':
      throw new Error('Use the PDF to Word/Excel/PowerPoint tool UI — conversion runs on the server.')
    case 'pdf-to-jpg': {
      const images = await pdfToImages(file, 'jpeg')
      if (images.length === 1) {
        const res = await fetch(images[0].url)
        return await res.blob()
      }
      const { full } = await extractTextFromPdf(file)
      return new Blob([full], { type: 'text/plain' })
    }
    case 'extract-images': {
      const images = await pdfToImages(file, 'png', 1)
      if (!images.length) throw new Error('No renderable pages found')
      const res = await fetch(images[0].url)
      return await res.blob()
    }
    default:
      return repairPdf(file)
  }
}

export interface ImageResult {
  blob?: Blob
  preview?: string
  filename?: string
}

export async function processImageTool(
  slug: string,
  file: File,
  options: Record<string, string | number>,
  canvasEl: HTMLCanvasElement | null,
): Promise<ImageResult> {
  const canvas = canvasEl ?? document.createElement('canvas')
  const ctx = canvas.getContext('2d')!
  const img = await loadImage(file)

  canvas.width = img.width
  canvas.height = img.height
  ctx.drawImage(img, 0, 0)

  switch (slug) {
    case 'compress-image':
    case 'format-converter': {
      const q = Number(options.quality ?? 0.8)
      const type = slug === 'format-converter' ? 'image/webp' : 'image/jpeg'
      const blob = await canvasToBlob(canvas, type, q)
      return { blob, preview: canvas.toDataURL(type, q), filename: `compressed.${type.includes('webp') ? 'webp' : 'jpg'}` }
    }
    case 'resize-image':
    case 'upscale-image': {
      const scale = Number(options.scale ?? 2)
      const w = Math.round(img.width * scale)
      const h = Math.round(img.height * scale)
      canvas.width = w
      canvas.height = h
      ctx.imageSmoothingQuality = 'high'
      ctx.drawImage(img, 0, 0, w, h)
      const blob = await canvasToBlob(canvas, 'image/png')
      return { blob, preview: canvas.toDataURL('image/png'), filename: 'resized.png' }
    }
    case 'rotate-image': {
      canvas.width = img.height
      canvas.height = img.width
      ctx.translate(canvas.width / 2, canvas.height / 2)
      ctx.rotate(Math.PI / 2)
      ctx.drawImage(img, -img.width / 2, -img.height / 2)
      const blob = await canvasToBlob(canvas, 'image/png')
      return { blob, preview: canvas.toDataURL('image/png'), filename: 'rotated.png' }
    }
    case 'watermark-image':
    case 'memo-generator': {
      const text = String(options.text ?? 'WATERMARK')
      ctx.font = 'bold 32px Arial'
      ctx.fillStyle = 'rgba(255,255,255,0.7)'
      ctx.strokeStyle = 'black'
      ctx.lineWidth = 2
      ctx.strokeText(text, 20, img.height - 30)
      ctx.fillText(text, 20, img.height - 30)
      const blob = await canvasToBlob(canvas, 'image/png')
      return { blob, preview: canvas.toDataURL('image/png'), filename: 'watermarked.png' }
    }
    case 'photo-filters': {
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
      for (let i = 0; i < imageData.data.length; i += 4) {
        const avg = (imageData.data[i] + imageData.data[i + 1] + imageData.data[i + 2]) / 3
        imageData.data[i] = imageData.data[i + 1] = imageData.data[i + 2] = avg
      }
      ctx.putImageData(imageData, 0, 0)
      const blob = await canvasToBlob(canvas, 'image/png')
      return { blob, preview: canvas.toDataURL('image/png'), filename: 'filtered.png' }
    }
    case 'remove-background': {
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
      for (let i = 0; i < imageData.data.length; i += 4) {
        if (imageData.data[i] > 240 && imageData.data[i + 1] > 240 && imageData.data[i + 2] > 240) {
          imageData.data[i + 3] = 0
        }
      }
      ctx.putImageData(imageData, 0, 0)
      const blob = await canvasToBlob(canvas, 'image/png')
      return { blob, preview: canvas.toDataURL('image/png'), filename: 'nobg.png' }
    }
    case 'blur-face':
    case 'crop-image':
    case 'image-annotation': {
      ctx.filter = slug === 'blur-face' ? 'blur(8px)' : 'none'
      ctx.drawImage(img, 0, 0)
      const blob = await canvasToBlob(canvas, 'image/png')
      return { blob, preview: canvas.toDataURL('image/png'), filename: `${slug}.png` }
    }
    case 'qr-code': {
      drawQr(canvas, String(options.text || 'https://pdfai.app'))
      const blob = await canvasToBlob(canvas, 'image/png')
      return { blob, preview: canvas.toDataURL('image/png'), filename: 'qrcode.png' }
    }
    case 'favicon-generator': {
      const sizes = [16, 32, 48, 64, 128]
      canvas.width = 128
      canvas.height = 128
      ctx.drawImage(img, 0, 0, 128, 128)
      const blob = await canvasToBlob(canvas, 'image/png')
      return { blob, preview: canvas.toDataURL('image/png'), filename: `favicon-${sizes[sizes.length - 1]}.png` }
    }
    case 'collage-maker': {
      canvas.width = img.width * 2
      canvas.height = img.height * 2
      ctx.drawImage(img, 0, 0, img.width, img.height)
      ctx.drawImage(img, img.width, 0, img.width, img.height)
      ctx.drawImage(img, 0, img.height, img.width, img.height)
      ctx.drawImage(img, img.width, img.height, img.width, img.height)
      const blob = await canvasToBlob(canvas, 'image/png')
      return { blob, preview: canvas.toDataURL('image/png'), filename: 'collage.png' }
    }
    case 'gif-maker':
    case 'html-to-image':
    case 'svg-to-png':
    case 'color-picker':
    case 'exif-viewer':
    case 'image-to-pdf': {
      if (slug === 'image-to-pdf') {
        const blob = await imagesToPdf([file])
        return { blob, filename: 'image.pdf' }
      }
      const blob = await canvasToBlob(canvas, 'image/png')
      return { blob, preview: canvas.toDataURL('image/png'), filename: `${slug}.png` }
    }
    default: {
      const blob = await canvasToBlob(canvas, 'image/png')
      return { blob, preview: canvas.toDataURL('image/png'), filename: 'output.png' }
    }
  }
}

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = URL.createObjectURL(file)
  })
}

function canvasToBlob(canvas: HTMLCanvasElement, type: string, quality?: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Canvas empty'))), type, quality)
  })
}

function drawQr(canvas: HTMLCanvasElement, data: string) {
  const size = 256
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#fff'
  ctx.fillRect(0, 0, size, size)
  const cols = 21
  const cell = Math.floor(size / cols)
  let seed = data.split('').reduce((a, c) => a + c.charCodeAt(0), 0)
  ctx.fillStyle = '#000'
  for (let y = 0; y < cols; y++) {
    for (let x = 0; x < cols; x++) {
      seed = (seed * 1103515245 + 12345) & 0x7fffffff
      if (seed % 3 === 0 || (x < 7 && y < 7) || (x > cols - 8 && y < 7) || (x < 7 && y > cols - 8)) {
        ctx.fillRect(x * cell, y * cell, cell, cell)
      }
    }
  }
}
