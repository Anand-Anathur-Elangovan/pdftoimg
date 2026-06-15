import { type ToolDefinition } from '@/lib/tools/registry'

export type PdfExtraField =
  | { type: 'none' }
  | { type: 'text'; label: string; placeholder: string; defaultValue?: string }
  | { type: 'rotation' }
  | { type: 'csv-data'; label?: string }

export interface PdfToolUiConfig {
  runLabel: string
  outputName: string
  multiple?: boolean
  appendOnDrop?: boolean
  reorderable?: boolean
  extra?: PdfExtraField
  loadingMessage?: string
}

const DEFAULT: PdfToolUiConfig = {
  runLabel: 'Process PDF',
  outputName: 'output.pdf',
}

const CONFIG: Partial<Record<string, PdfToolUiConfig>> = {
  'compress-pdf': { runLabel: 'Compress PDF', outputName: 'compressed.pdf', loadingMessage: 'Compressing PDF…' },
  'flatten-pdf': { runLabel: 'Flatten PDF', outputName: 'flattened.pdf' },
  'repair-pdf': { runLabel: 'Repair PDF', outputName: 'repaired.pdf' },
  'watermark-pdf': {
    runLabel: 'Add watermark',
    outputName: 'watermarked.pdf',
    extra: { type: 'text', label: 'Watermark text', placeholder: 'CONFIDENTIAL', defaultValue: 'CONFIDENTIAL' },
  },
  'header-footer': {
    runLabel: 'Add header & footer',
    outputName: 'header-footer.pdf',
    extra: { type: 'text', label: 'Header / footer text', placeholder: 'Document title', defaultValue: 'Header Footer' },
  },
  'metadata-editor': {
    runLabel: 'Save metadata',
    outputName: 'metadata.pdf',
    extra: { type: 'text', label: 'Field (key=value)', placeholder: 'title=My Document' },
  },
  'redact-pdf': {
    runLabel: 'Apply redaction',
    outputName: 'redacted.pdf',
    extra: { type: 'text', label: 'Text to redact', placeholder: 'Sensitive term' },
  },
  'sign-pdf': {
    runLabel: 'Sign PDF',
    outputName: 'signed.pdf',
    extra: { type: 'text', label: 'Signature label', placeholder: 'Your name', defaultValue: 'Electronic Signature' },
  },
  'rotate-pdf': {
    runLabel: 'Rotate PDF',
    outputName: 'rotated.pdf',
    extra: { type: 'rotation' },
  },
  'page-numbering': { runLabel: 'Add page numbers', outputName: 'numbered.pdf' },
  'bookmarks-pdf': { runLabel: 'Process PDF', outputName: 'bookmarks.pdf' },
  'form-creator': { runLabel: 'Create form PDF', outputName: 'form.pdf' },
  'batch-pdf': { runLabel: 'Process batch', outputName: 'batch.pdf', multiple: true, appendOnDrop: true },
  'pdf-diff': { runLabel: 'Compare PDFs', outputName: 'diff.pdf', multiple: true },
  'edit-pdf': { runLabel: 'Save PDF', outputName: 'edited.pdf' },
  'jpg-to-pdf': {
    runLabel: 'Convert to PDF',
    outputName: 'images.pdf',
    multiple: true,
    appendOnDrop: true,
  },
  'pdf-to-jpg': { runLabel: 'Convert to JPG', outputName: 'pages.zip' },
  'pdf-to-html': { runLabel: 'Convert to HTML', outputName: 'document.html' },
  'pdf-to-markdown': { runLabel: 'Convert to Markdown', outputName: 'document.md' },
  'pdf-to-pdfa': { runLabel: 'Convert to PDF/A', outputName: 'pdfa.pdf' },
  'excel-to-pdf': {
    runLabel: 'Convert to PDF',
    outputName: 'spreadsheet.pdf',
    extra: { type: 'csv-data', label: 'CSV data (optional)' },
  },
  'extract-text': { runLabel: 'Extract text', outputName: 'extracted.txt' },
  'extract-images': { runLabel: 'Extract images', outputName: 'page-1.png' },
  'ocr-pdf': { runLabel: 'Run OCR', outputName: 'ocr.txt' },
}

export function getPdfToolConfig(slug: string): PdfToolUiConfig {
  return { ...DEFAULT, ...CONFIG[slug], runLabel: CONFIG[slug]?.runLabel ?? DEFAULT.runLabel }
}

export const CUSTOM_PDF_TOOL_SLUGS = new Set([
  'merge-pdf',
  'split-pdf',
  'reorder-pdf',
  'protect-pdf',
  'unlock-pdf',
  'pdf-to-word',
  'pdf-to-excel',
  'pdf-to-pptx',
])

export const IMAGE_TOOL_SLUGS = new Set([
  'compress-image', 'crop-image', 'resize-image', 'upscale-image', 'watermark-image',
  'rotate-image', 'format-converter', 'qr-code', 'favicon-generator', 'collage-maker',
  'gif-maker', 'photo-filters', 'color-picker', 'exif-viewer', 'html-to-image',
  'memo-generator', 'image-annotation', 'svg-to-png', 'remove-background', 'blur-face',
  'image-to-pdf',
])

export function getImageToolConfig(slug: string) {
  const labels: Record<string, { runLabel: string; outputName: string; extra?: PdfExtraField }> = {
    'compress-image': { runLabel: 'Compress image', outputName: 'compressed.jpg' },
    'format-converter': { runLabel: 'Convert format', outputName: 'converted.webp' },
    'resize-image': { runLabel: 'Resize image', outputName: 'resized.png' },
    'upscale-image': { runLabel: 'Upscale image', outputName: 'upscaled.png' },
    'rotate-image': { runLabel: 'Rotate image', outputName: 'rotated.png' },
    'watermark-image': {
      runLabel: 'Add watermark',
      outputName: 'watermarked.png',
      extra: { type: 'text', label: 'Watermark text', placeholder: 'WATERMARK', defaultValue: 'WATERMARK' },
    },
    'memo-generator': {
      runLabel: 'Generate memo',
      outputName: 'memo.png',
      extra: { type: 'text', label: 'Memo text', placeholder: 'Note text', defaultValue: 'MEMO' },
    },
    'qr-code': {
      runLabel: 'Generate QR code',
      outputName: 'qrcode.png',
      extra: { type: 'text', label: 'URL or text', placeholder: 'https://example.com', defaultValue: 'https://pdfai.app' },
    },
  }
  return labels[slug] ?? { runLabel: 'Process image', outputName: slug + '-output.png' }
}

export function toolDisplayName(tool: ToolDefinition): string {
  return tool.name
}
