export const APP_NAME = 'PDF AI'
export const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'

export type ToolCategory = 'pdf' | 'image' | 'ai' | 'vault'

export interface ToolDefinition {
  slug: string
  name: string
  description: string
  category: ToolCategory
  icon: string
  isFree: boolean
  isAI: boolean
  isPro?: boolean
  keywords?: string[]
}

export const TOOLS: ToolDefinition[] = [
  { slug: 'merge-pdf', name: 'Merge PDF', description: 'Combine multiple PDFs into one document', category: 'pdf', icon: '📎', isFree: true, isAI: false, keywords: ['merge', 'combine'] },
  { slug: 'split-pdf', name: 'Split PDF', description: 'Extract pages or split into multiple files', category: 'pdf', icon: '✂️', isFree: true, isAI: false },
  { slug: 'rotate-pdf', name: 'Rotate PDF', description: 'Rotate PDF pages to correct orientation', category: 'pdf', icon: '🔄', isFree: true, isAI: false },
  { slug: 'reorder-pdf', name: 'Reorder PDF', description: 'Drag and drop to rearrange PDF pages', category: 'pdf', icon: '📋', isFree: true, isAI: false },
  { slug: 'protect-pdf', name: 'Protect PDF', description: 'Add AES password protection to your PDF', category: 'pdf', icon: '🔒', isFree: true, isAI: false },
  { slug: 'unlock-pdf', name: 'Unlock PDF', description: 'Remove password protection from PDF', category: 'pdf', icon: '🔓', isFree: true, isAI: false },
  { slug: 'watermark-pdf', name: 'Watermark PDF', description: 'Add text watermark to every page', category: 'pdf', icon: '💧', isFree: true, isAI: false },
  { slug: 'repair-pdf', name: 'Repair PDF', description: 'Fix corrupted or damaged PDF files', category: 'pdf', icon: '🔧', isFree: true, isAI: false },
  { slug: 'flatten-pdf', name: 'Flatten PDF', description: 'Flatten form fields and annotations', category: 'pdf', icon: '📄', isFree: true, isAI: false },
  { slug: 'compress-pdf', name: 'Compress PDF', description: 'Reduce PDF file size', category: 'pdf', icon: '🗜️', isFree: true, isAI: false },
  { slug: 'redact-pdf', name: 'Redact PDF', description: 'Permanently black out sensitive text areas', category: 'pdf', icon: '⬛', isFree: true, isAI: false },
  { slug: 'edit-pdf', name: 'Edit PDF', description: 'Add text highlights and annotations', category: 'pdf', icon: '✏️', isFree: true, isAI: false },
  { slug: 'sign-pdf', name: 'Sign PDF', description: 'Sign PDFs electronically with audit trail', category: 'pdf', icon: '✍️', isFree: true, isAI: false },
  { slug: 'page-numbering', name: 'Page Numbers', description: 'Add page numbers to your PDF', category: 'pdf', icon: '🔢', isFree: true, isAI: false },
  { slug: 'header-footer', name: 'Header & Footer', description: 'Add headers and footers to PDF pages', category: 'pdf', icon: '📰', isFree: true, isAI: false },
  { slug: 'metadata-editor', name: 'Metadata Editor', description: 'View and edit PDF metadata fields', category: 'pdf', icon: '🏷️', isFree: true, isAI: false },
  { slug: 'bookmarks-pdf', name: 'PDF Bookmarks', description: 'Add table of contents bookmarks', category: 'pdf', icon: '🔖', isFree: true, isAI: false },
  { slug: 'form-creator', name: 'Form Creator', description: 'Create fillable PDF form fields', category: 'pdf', icon: '📝', isFree: true, isAI: false },
  { slug: 'batch-pdf', name: 'Batch PDF', description: 'Run multiple operations on PDFs at once', category: 'pdf', icon: '📦', isFree: true, isAI: false },
  { slug: 'pdf-diff', name: 'PDF Diff', description: 'Compare two PDF documents', category: 'pdf', icon: '⚖️', isFree: true, isAI: false },
  { slug: 'jpg-to-pdf', name: 'JPG to PDF', description: 'Combine JPG images into a single PDF', category: 'pdf', icon: '🖼️', isFree: true, isAI: false },
  { slug: 'pdf-to-jpg', name: 'PDF to JPG', description: 'Convert every PDF page to JPG images', category: 'pdf', icon: '📸', isFree: true, isAI: false },
  { slug: 'pdf-to-word', name: 'PDF to Word', description: 'Convert PDF to editable DOCX (Stirling-PDF / LibreOffice)', category: 'pdf', icon: '📝', isFree: true, isAI: false },
  { slug: 'pdf-to-excel', name: 'PDF to Excel', description: 'Extract PDF tables to XLSX (Stirling-PDF / Tabula)', category: 'pdf', icon: '📊', isFree: true, isAI: false },
  { slug: 'pdf-to-pptx', name: 'PDF to PowerPoint', description: 'Convert PDF to PPTX slides (Stirling-PDF / LibreOffice)', category: 'pdf', icon: '📽️', isFree: true, isAI: false },
  { slug: 'pdf-to-html', name: 'PDF to HTML', description: 'Convert PDF content to HTML', category: 'pdf', icon: '🌐', isFree: true, isAI: false },
  { slug: 'pdf-to-markdown', name: 'PDF to Markdown', description: 'Convert PDF text to Markdown', category: 'pdf', icon: '📑', isFree: true, isAI: false },
  { slug: 'pdf-to-pdfa', name: 'PDF to PDF/A', description: 'Convert to archival PDF/A format', category: 'pdf', icon: '🗄️', isFree: true, isAI: false },
  { slug: 'excel-to-pdf', name: 'Excel to PDF', description: 'Convert CSV/Excel data to PDF', category: 'pdf', icon: '📈', isFree: true, isAI: false },
  { slug: 'extract-images', name: 'Extract Images', description: 'Extract embedded images from PDF', category: 'pdf', icon: '🎨', isFree: true, isAI: false },
  { slug: 'extract-text', name: 'Extract Text', description: 'Extract all text from PDF to TXT/JSON', category: 'pdf', icon: '📃', isFree: true, isAI: false },
  { slug: 'ocr-pdf', name: 'OCR PDF', description: 'Make scanned PDFs searchable with OCR', category: 'pdf', icon: '👁️', isFree: false, isAI: true },
  { slug: 'compress-image', name: 'Compress Image', description: 'Reduce image file size without quality loss', category: 'image', icon: '🗜️', isFree: true, isAI: false },
  { slug: 'crop-image', name: 'Crop Image', description: 'Crop images to any size or aspect ratio', category: 'image', icon: '✂️', isFree: true, isAI: false },
  { slug: 'resize-image', name: 'Resize Image', description: 'Resize to exact dimensions or percentages', category: 'image', icon: '📐', isFree: true, isAI: false },
  { slug: 'upscale-image', name: 'AI Upscale Image', description: 'Upscale images up to 4x with sharpening', category: 'image', icon: '🔍', isFree: false, isAI: true },
  { slug: 'watermark-image', name: 'Watermark Image', description: 'Add text watermark to images', category: 'image', icon: '💧', isFree: true, isAI: false },
  { slug: 'rotate-image', name: 'Rotate & Flip', description: 'Rotate and flip images', category: 'image', icon: '🔄', isFree: true, isAI: false },
  { slug: 'format-converter', name: 'Format Converter', description: 'Convert between PNG, JPG, WebP', category: 'image', icon: '🔀', isFree: true, isAI: false },
  { slug: 'qr-code', name: 'QR Code Generator', description: 'Generate QR codes from text or URLs', category: 'image', icon: '📱', isFree: true, isAI: false },
  { slug: 'favicon-generator', name: 'Favicon Generator', description: 'Generate favicons in multiple sizes', category: 'image', icon: '⭐', isFree: true, isAI: false },
  { slug: 'collage-maker', name: 'Collage Maker', description: 'Combine images into a collage', category: 'image', icon: '🖼️', isFree: true, isAI: false },
  { slug: 'gif-maker', name: 'GIF Maker', description: 'Create animated GIFs from images', category: 'image', icon: '🎬', isFree: true, isAI: false },
  { slug: 'photo-filters', name: 'Photo Filters', description: 'Apply filters to your photos', category: 'image', icon: '🎨', isFree: true, isAI: false },
  { slug: 'color-picker', name: 'Color Picker', description: 'Pick colors from any image', category: 'image', icon: '🎯', isFree: true, isAI: false },
  { slug: 'exif-viewer', name: 'EXIF Viewer', description: 'View image EXIF metadata', category: 'image', icon: '📷', isFree: true, isAI: false },
  { slug: 'html-to-image', name: 'HTML to Image', description: 'Render HTML snippets to PNG', category: 'image', icon: '🖥️', isFree: true, isAI: false },
  { slug: 'memo-generator', name: 'Memo Generator', description: 'Generate memes with custom text', category: 'image', icon: '😂', isFree: true, isAI: false },
  { slug: 'image-annotation', name: 'Image Annotation', description: 'Draw and annotate on images', category: 'image', icon: '✏️', isFree: true, isAI: false },
  { slug: 'svg-to-png', name: 'SVG to PNG', description: 'Convert SVG files to PNG', category: 'image', icon: '🔄', isFree: true, isAI: false },
  { slug: 'remove-background', name: 'Remove Background', description: 'Remove image backgrounds client-side', category: 'image', icon: '🪄', isFree: true, isAI: false },
  { slug: 'blur-face', name: 'Blur Face', description: 'Blur regions in images for privacy', category: 'image', icon: '😶‍🌫️', isFree: true, isAI: false },
  { slug: 'image-to-pdf', name: 'Image to PDF', description: 'Convert images to PDF document', category: 'image', icon: '📄', isFree: true, isAI: false },
  { slug: 'chat-pdf', name: 'Chat with PDF', description: 'Ask questions about your PDF with AI', category: 'ai', icon: '💬', isFree: false, isAI: true, isPro: true },
  { slug: 'multi-doc-synthesis', name: 'Multi-Doc Synthesis', description: 'Summarize, compare, or Q&A across PDFs', category: 'ai', icon: '📚', isFree: false, isAI: true },
  { slug: 'semantic-search', name: 'Semantic Search', description: 'Search PDFs by meaning with embeddings', category: 'ai', icon: '🔎', isFree: false, isAI: true },
  { slug: 'smart-redaction', name: 'Smart Redaction', description: 'AI detection and blackout of PII', category: 'ai', icon: '🛡️', isFree: false, isAI: true },
  { slug: 'translate-pdf', name: 'Translate PDF', description: 'Translate PDFs into 35+ languages', category: 'ai', icon: '🌍', isFree: false, isAI: true, isPro: true },
  { slug: 'smart-fill', name: 'Smart Form Fill', description: 'AI auto-fill PDF forms from your data', category: 'ai', icon: '📋', isFree: false, isAI: true },
  { slug: 'ai-cleanup', name: 'AI Cleanup', description: 'Remove scan noise and OCR artifacts', category: 'ai', icon: '✨', isFree: false, isAI: true },
  { slug: 'legal-vault', name: 'Legal Vault', description: 'Strip PDF metadata entirely in browser', category: 'vault', icon: '⚖️', isFree: false, isAI: false, isPro: true },
]

export function getTool(slug: string): ToolDefinition | undefined {
  return TOOLS.find((t) => t.slug === slug)
}

export function getToolsByCategory(category: ToolCategory): ToolDefinition[] {
  return TOOLS.filter((t) => t.category === category)
}

export const CATEGORY_META: Record<ToolCategory, { title: string; color: string }> = {
  pdf: { title: 'PDF Tools', color: 'blue' },
  image: { title: 'Image Tools', color: 'emerald' },
  ai: { title: 'AI Tools', color: 'violet' },
  vault: { title: 'Legal Vault', color: 'amber' },
}
