import { type NextRequest } from 'next/server'
import { PDF_MAX_BYTES } from '@/lib/pdf/encryption'
import {
  convertPdfViaStirling,
  OFFICE_EXT,
  OFFICE_MIME,
  type StirlingOfficeFormat,
} from '@/lib/pdf/stirling'
import { rateLimitReq, rateLimitResponse } from '@/lib/rate-limit'

export const dynamic = 'force-dynamic'
export const maxDuration = 120

export function createPdfToOfficeHandler(format: StirlingOfficeFormat) {
  return async function POST(request: NextRequest) {
    const rl = await rateLimitReq(request, 'free-tier')
    if (!rl.ok) return rateLimitResponse()

    try {
      const form = await request.formData()
      const file = form.get('file')

      if (!(file instanceof File)) {
        return Response.json({ error: 'PDF file required' }, { status: 400 })
      }
      if (file.size > PDF_MAX_BYTES) {
        return Response.json({ error: 'File exceeds 50 MB limit' }, { status: 400 })
      }

      const converted = await convertPdfViaStirling(
        Buffer.from(await file.arrayBuffer()),
        file.name,
        format,
      )

      const baseName = file.name.replace(/\.pdf$/i, '') || 'document'
      const ext = OFFICE_EXT[format]
      return new Response(new Uint8Array(converted), {
        headers: {
          'Content-Type': OFFICE_MIME[format],
          'Content-Disposition': 'attachment; filename="' + baseName + '.' + ext + '"',
        },
      })
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Conversion failed'
      const status = message.includes('not configured') ? 503 : 400
      return Response.json({ error: message }, { status })
    }
  }
}
