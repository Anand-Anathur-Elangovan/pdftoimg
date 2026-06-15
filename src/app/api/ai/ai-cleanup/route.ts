import { type NextRequest } from 'next/server'
import { getOpenAI, MODELS } from '@/lib/openai'
import { consumeAICredit, creditErrorResponse } from '@/lib/ai/credits'
import { rateLimitReq, rateLimitResponse } from '@/lib/rate-limit'
import { extractPdfText, chunkText } from '@/lib/ai/pdf-text'

export const dynamic = 'force-dynamic'
export const maxDuration = 60

export async function POST(request: NextRequest) {
  const rl = await rateLimitReq(request)
  if (!rl.ok) return rateLimitResponse()

  const credit = await consumeAICredit('ai-cleanup')
  if (!credit.success) return creditErrorResponse(credit)

  const form = await request.formData()
  const file = form.get('files') as File | null
  if (!file) return Response.json({ error: 'PDF required' }, { status: 400 })

  const text = await extractPdfText(Buffer.from(await file.arrayBuffer()))
  const openai = getOpenAI()
  const cleaned = await openai.chat.completions.create({
    model: MODELS.chat,
    messages: [
      { role: 'system', content: 'Clean OCR noise, fix spacing and artifacts. Return cleaned text only.' },
      { role: 'user', content: chunkText(text) },
    ],
  })

  return Response.json({ result: cleaned.choices[0]?.message?.content ?? text })
}
