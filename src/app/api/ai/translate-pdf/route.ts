import { type NextRequest } from 'next/server'
import { getOpenAI, MODELS } from '@/lib/openai'
import { consumeAICredit, creditErrorResponse } from '@/lib/ai/credits'
import { rateLimitReq, rateLimitResponse } from '@/lib/rate-limit'
import { extractPdfText, chunkText } from '@/lib/ai/pdf-text'

export const dynamic = 'force-dynamic'
export const maxDuration = 120

export async function POST(request: NextRequest) {
  const rl = await rateLimitReq(request)
  if (!rl.ok) return rateLimitResponse()

  const credit = await consumeAICredit('translate-pdf')
  if (!credit.success) return creditErrorResponse(credit)

  const form = await request.formData()
  const file = form.get('files') as File | null
  const targetLang = (form.get('question') as string) || (form.get('targetLanguage') as string) || 'Spanish'

  if (!file) return Response.json({ error: 'PDF required' }, { status: 400 })

  const text = await extractPdfText(Buffer.from(await file.arrayBuffer()))
  const openai = getOpenAI()
  const translated = await openai.chat.completions.create({
    model: MODELS.chat,
    messages: [
      { role: 'system', content: `Translate to ${targetLang}. Preserve structure with page breaks as --- Page N ---.` },
      { role: 'user', content: chunkText(text, 12000) },
    ],
  })

  const result = translated.choices[0]?.message?.content ?? ''
  const blob = new Blob([result], { type: 'text/plain' })
  const base64 = Buffer.from(await blob.arrayBuffer()).toString('base64')

  return Response.json({
    downloadUrl: `data:text/plain;base64,${base64}`,
    pageCount: (text.match(/\f/g)?.length ?? 0) + 1,
    wordCount: result.split(/\s+/).length,
    targetLang,
    result,
  })
}
