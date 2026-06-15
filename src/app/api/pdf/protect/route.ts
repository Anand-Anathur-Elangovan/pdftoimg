import { type NextRequest } from 'next/server'
import { encryptPdfBuffer, PDF_MAX_BYTES } from '@/lib/pdf/encryption'
import { rateLimitReq, rateLimitResponse } from '@/lib/rate-limit'

export const dynamic = 'force-dynamic'
export const maxDuration = 60

export async function POST(request: NextRequest) {
  const rl = await rateLimitReq(request, 'free-tier')
  if (!rl.ok) return rateLimitResponse()

  try {
    const form = await request.formData()
    const file = form.get('file')
    const password = String(form.get('password') ?? '')
    const ownerPassword = String(form.get('ownerPassword') ?? '') || undefined

    if (!(file instanceof File)) {
      return Response.json({ error: 'PDF file required' }, { status: 400 })
    }
    if (!password.trim()) {
      return Response.json({ error: 'Password required' }, { status: 400 })
    }
    if (file.size > PDF_MAX_BYTES) {
      return Response.json({ error: 'File exceeds 50 MB limit' }, { status: 400 })
    }

    const encrypted = await encryptPdfBuffer(
      Buffer.from(await file.arrayBuffer()),
      password,
      ownerPassword,
    )

    const baseName = file.name.replace(/\.pdf$/i, '') || 'document'
    return new Response(new Uint8Array(encrypted), {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${baseName}-protected.pdf"`,
      },
    })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Encryption failed'
    return Response.json({ error: message }, { status: 400 })
  }
}
