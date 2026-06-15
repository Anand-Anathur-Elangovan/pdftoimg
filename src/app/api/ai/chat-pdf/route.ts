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

  const credit = await consumeAICredit('chat-pdf')
  if (!credit.success) return creditErrorResponse(credit)

  const form = await request.formData()
  const file = form.get('files') as File | null
  const question = (form.get('question') as string) || 'Summarize this document.'

  if (!file) return Response.json({ error: 'PDF required' }, { status: 400 })

  const text = chunkText(await extractPdfText(Buffer.from(await file.arrayBuffer())))
  const openai = getOpenAI()
  const completion = await openai.chat.completions.create({
    model: MODELS.chat,
    messages: [
      { role: 'system', content: 'Answer based only on the provided PDF text.' },
      { role: 'user', content: `Document:\n${text}\n\nQuestion: ${question}` },
    ],
  })

  return Response.json({ result: completion.choices[0]?.message?.content ?? '' })
}
