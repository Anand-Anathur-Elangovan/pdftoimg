import { type NextRequest } from 'next/server'
import { getOpenAI, MODELS } from '@/lib/openai'
import { consumeAICredit, creditErrorResponse } from '@/lib/ai/credits'
import { rateLimitReq, rateLimitResponse } from '@/lib/rate-limit'
import { extractPdfTexts, chunkText } from '@/lib/ai/pdf-text'

export const dynamic = 'force-dynamic'
export const maxDuration = 60

const embeddingCache = new Map<string, number[]>()

async function embed(text: string, openai: ReturnType<typeof getOpenAI>) {
  const res = await openai.embeddings.create({ model: MODELS.embedding, input: chunkText(text, 8000) })
  return res.data[0].embedding
}

function cosine(a: number[], b: number[]) {
  let dot = 0, na = 0, nb = 0
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i]
    na += a[i] * a[i]
    nb += b[i] * b[i]
  }
  return dot / (Math.sqrt(na) * Math.sqrt(nb))
}

export async function POST(request: NextRequest) {
  const rl = await rateLimitReq(request)
  if (!rl.ok) return rateLimitResponse()

  const credit = await consumeAICredit('semantic-search')
  if (!credit.success) return creditErrorResponse(credit)

  const form = await request.formData()
  const action = form.get('action') as string
  const openai = getOpenAI()

  if (action === 'index') {
    const files = form.getAll('files').filter((f): f is File => f instanceof File)
    if (!files.length) return Response.json({ error: 'No files' }, { status: 400 })
    const texts = await extractPdfTexts(files)
    const ids: string[] = []
    texts.forEach((t, i) => {
      const id = `doc-${Date.now()}-${i}`
      embeddingCache.set(id, []) // placeholder
      embeddingCache.set(`${id}:text`, t as unknown as number[])
      ids.push(id)
    })
    for (let i = 0; i < ids.length; i++) {
      const emb = await embed(texts[i], openai)
      embeddingCache.set(ids[i], emb)
    }
    return Response.json({ documentIds: ids })
  }

  const query = form.get('query') as string
  const docIds = JSON.parse((form.get('documentIds') as string) || '[]') as string[]
  if (!query) return Response.json({ error: 'Query required' }, { status: 400 })

  const qEmb = await embed(query, openai)
  const results = docIds
    .map((id) => {
      const emb = embeddingCache.get(id)
      const text = embeddingCache.get(`${id}:text`) as unknown as string
      if (!emb || !text) return null
      return { docName: id, snippet: String(text).slice(0, 200), similarity: cosine(qEmb, emb) }
    })
    .filter(Boolean)
    .sort((a, b) => (b!.similarity - a!.similarity))
    .slice(0, 5)

  return Response.json({ results })
}
