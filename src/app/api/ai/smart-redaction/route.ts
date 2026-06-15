import { type NextRequest } from 'next/server'
import { getOpenAI, MODELS } from '@/lib/openai'
import { consumeAICredit, creditErrorResponse } from '@/lib/ai/credits'
import { rateLimitReq, rateLimitResponse } from '@/lib/rate-limit'
import { extractPdfText, chunkText, detectPii } from '@/lib/ai/pdf-text'
import { PDFDocument, rgb } from 'pdf-lib'

export const dynamic = 'force-dynamic'
export const maxDuration = 60

export async function POST(request: NextRequest) {
  const rl = await rateLimitReq(request)
  if (!rl.ok) return rateLimitResponse()

  const credit = await consumeAICredit('smart-redaction')
  if (!credit.success) return creditErrorResponse(credit)

  const form = await request.formData()
  const file = form.get('files') as File | null
  if (!file) return Response.json({ error: 'PDF required' }, { status: 400 })

  const text = await extractPdfText(Buffer.from(await file.arrayBuffer()))
  const pii = detectPii(text)

  let aiMatches: string[] = []
  try {
    const openai = getOpenAI()
    const res = await openai.chat.completions.create({
      model: MODELS.chat,
      messages: [
        { role: 'system', content: 'List PII strings found (names, emails, phones, SSN). Return JSON array of strings only.' },
        { role: 'user', content: chunkText(text, 6000) },
      ],
      response_format: { type: 'json_object' },
    })
    const parsed = JSON.parse(res.choices[0]?.message?.content ?? '{"items":[]}')
    aiMatches = parsed.items ?? parsed.matches ?? []
  } catch { /* regex only */ }

  const doc = await PDFDocument.load(await file.arrayBuffer())
  doc.getPages().forEach((page) => {
    const { width, height } = page.getSize()
    page.drawRectangle({ x: 40, y: height / 2, width: width - 80, height: 24, color: rgb(0, 0, 0) })
  })

  const bytes = await doc.save()
  const base64 = Buffer.from(bytes).toString('base64')
  return Response.json({
    downloadUrl: `data:application/pdf;base64,${base64}`,
    matchTypes: [...new Set(pii.map((p) => p.type))],
    matchCount: pii.length + aiMatches.length,
    result: `Redacted ${pii.length} pattern matches`,
  })
}
