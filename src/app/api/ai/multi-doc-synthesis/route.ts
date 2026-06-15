import { type NextRequest } from 'next/server'
import { getOpenAI, MODELS } from '@/lib/openai'
import { consumeAICredit, creditErrorResponse } from '@/lib/ai/credits'
import { rateLimitReq, rateLimitResponse } from '@/lib/rate-limit'
import { extractPdfTexts, chunkText } from '@/lib/ai/pdf-text'

export const dynamic = 'force-dynamic'
export const maxDuration = 60

const MAX_FILE_SIZE = 50 * 1024 * 1024
const MIN_FILES = 2
const MAX_FILES = 5

type SynthesisTask = 'summarize' | 'compare' | 'key-points' | 'qa'

function buildTaskInstruction(task: SynthesisTask, question?: string): string {
  switch (task) {
    case 'summarize':
      return 'Summarize each document individually, then provide an overall synthesis showing how they relate.'
    case 'compare':
      return 'Compare these documents in detail. Cover main topics, key arguments, similarities and differences.'
    case 'key-points':
      return 'Extract and organize the most important points across all documents. Group related points.'
    case 'qa':
      return `Answer this question using evidence from all documents: ${question}\n\nCite which document supports each point.`
  }
}

export async function POST(request: NextRequest) {
  const rl = await rateLimitReq(request)
  if (!rl.ok) return rateLimitResponse()

  const credit = await consumeAICredit('multi-doc-synthesis')
  if (!credit.success) return creditErrorResponse(credit)

  const form = await request.formData()
  const files = form.getAll('files').filter((f): f is File => f instanceof File)
  const task = (form.get('task') as SynthesisTask) || 'summarize'
  const question = form.get('question') as string | null

  if (files.length < MIN_FILES || files.length > MAX_FILES) {
    return Response.json({ error: `Upload ${MIN_FILES}-${MAX_FILES} PDF files` }, { status: 400 })
  }
  if (task === 'qa' && !question?.trim()) {
    return Response.json({ error: 'Question required for Q&A mode' }, { status: 400 })
  }
  for (const f of files) {
    if (f.size > MAX_FILE_SIZE) return Response.json({ error: 'Max 50 MB per file' }, { status: 400 })
  }

  const texts = await extractPdfTexts(files)
  const docs = texts.map((t, i) => `--- Document ${i + 1}: ${files[i].name} ---\n${chunkText(t)}`).join('\n\n')
  const instruction = buildTaskInstruction(task, question ?? undefined)

  const openai = getOpenAI()
  const stream = await openai.chat.completions.create({
    model: MODELS.chat,
    stream: true,
    messages: [
      { role: 'system', content: 'You are a document analysis assistant. Be thorough and structured.' },
      { role: 'user', content: `${instruction}\n\n${docs}` },
    ],
  })

  const encoder = new TextEncoder()
  const body = new ReadableStream({
    async start(controller) {
      controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: 'progress', message: 'Analyzing documents…' })}\n\n`))
      try {
        for await (const chunk of stream) {
          const content = chunk.choices[0]?.delta?.content
          if (content) {
            controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: 'delta', content })}\n\n`))
          }
        }
        controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: 'done' })}\n\n`))
      } catch (e) {
        controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: 'error', message: e instanceof Error ? e.message : 'Stream failed' })}\n\n`))
      }
      controller.close()
    },
  })

  return new Response(body, {
    headers: { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache' },
  })
}
