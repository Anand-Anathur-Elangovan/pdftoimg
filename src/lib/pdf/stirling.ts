export type StirlingOfficeFormat = 'word' | 'xlsx' | 'presentation'

const ENDPOINTS: Record<StirlingOfficeFormat, string> = {
  word: '/api/v1/convert/pdf/word',
  xlsx: '/api/v1/convert/pdf/xlsx',
  presentation: '/api/v1/convert/pdf/presentation',
}

const OUTPUT_FORMAT: Record<StirlingOfficeFormat, string> = {
  word: 'docx',
  xlsx: 'xlsx',
  presentation: 'pptx',
}

export const OFFICE_MIME: Record<StirlingOfficeFormat, string> = {
  word: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  presentation: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
}

export const OFFICE_EXT: Record<StirlingOfficeFormat, string> = {
  word: 'docx',
  xlsx: 'xlsx',
  presentation: 'pptx',
}

export function isStirlingConfigured(): boolean {
  return Boolean(process.env.STIRLING_PDF_URL?.trim())
}

function stirlingBaseUrl(): string {
  const url = process.env.STIRLING_PDF_URL?.trim().replace(/\/$/, '')
  if (!url) {
    throw new Error(
      'Office conversion is not configured. Set STIRLING_PDF_URL and run Stirling-PDF (see README).',
    )
  }
  return url
}

/** Convert PDF to DOCX/XLSX/PPTX via self-hosted Stirling-PDF (LibreOffice + Tabula). */
export async function convertPdfViaStirling(
  pdfBytes: Buffer,
  filename: string,
  format: StirlingOfficeFormat,
): Promise<Buffer> {
  const baseUrl = stirlingBaseUrl()
  const form = new FormData()
  form.append(
    'fileInput',
    new Blob([new Uint8Array(pdfBytes)], { type: 'application/pdf' }),
    filename.endsWith('.pdf') ? filename : filename + '.pdf',
  )
  form.append('outputFormat', OUTPUT_FORMAT[format])

  const headers: Record<string, string> = {}
  const apiKey = process.env.STIRLING_API_KEY?.trim()
  if (apiKey) headers['X-API-KEY'] = apiKey

  const res = await fetch(baseUrl + ENDPOINTS[format], {
    method: 'POST',
    headers,
    body: form,
  })

  if (!res.ok) {
    const detail = (await res.text().catch(() => '')).slice(0, 300)
    if (res.status === 404) {
      throw new Error(
        'Stirling-PDF API not found at STIRLING_PDF_URL. Deploy a separate Stirling service (stirling/ folder on Railway) — not the Next.js app URL. See PROJECT.md.',
      )
    }
    throw new Error(detail || 'Stirling-PDF conversion failed (' + res.status + ')')
  }

  return Buffer.from(await res.arrayBuffer())
}
