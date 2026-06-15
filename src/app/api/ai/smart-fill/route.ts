import { type NextRequest } from 'next/server'
import { getOpenAI, MODELS } from '@/lib/openai'
import { consumeAICredit, creditErrorResponse } from '@/lib/ai/credits'
import { rateLimitReq, rateLimitResponse } from '@/lib/rate-limit'
import { PDFDocument } from 'pdf-lib'

export const dynamic = 'force-dynamic'
export const maxDuration = 60

export async function POST(request: NextRequest) {
  const rl = await rateLimitReq(request)
  if (!rl.ok) return rateLimitResponse()

  const form = await request.formData()
  const action = form.get('action') as string
  const file = (form.get('file') ?? form.getAll('files')[0]) as File | null

  if (action === 'extract') {
    if (!file) return Response.json({ error: 'File required' }, { status: 400 })
    const doc = await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true })
    const formFields = doc.getForm().getFields().map((f) => ({
      name: f.getName(),
      type: 'text' as const,
    }))
    return Response.json({ fields: formFields, message: formFields.length ? undefined : 'No fillable fields detected' })
  }

  const credit = await consumeAICredit('smart-fill')
  if (!credit.success) return creditErrorResponse(credit)

  const fieldData = form.get('fieldData') as string
  const userData = form.get('question') as string || fieldData
  if (!file) return Response.json({ error: 'File required' }, { status: 400 })

  const openai = getOpenAI()
  const mapping = await openai.chat.completions.create({
    model: MODELS.chat,
    messages: [
      { role: 'system', content: 'Map user data to PDF form field names. Return JSON object fieldName->value.' },
      { role: 'user', content: userData },
    ],
    response_format: { type: 'json_object' },
  })

  const values = JSON.parse(mapping.choices[0]?.message?.content ?? '{}')
  const doc = await PDFDocument.load(await file.arrayBuffer())
  const pdfForm = doc.getForm()
  let filled = 0
  for (const [name, value] of Object.entries(values)) {
    try {
      pdfForm.getTextField(name).setText(String(value))
      filled++
    } catch { /* skip */ }
  }

  const bytes = await doc.save()
  const base64 = Buffer.from(bytes).toString('base64')
  return Response.json({
    downloadUrl: `data:application/pdf;base64,${base64}`,
    filledCount: filled,
    fieldMappings: values,
  })
}
