import { type NextRequest } from 'next/server'

const PRESETS: Record<string, { limit: number; windowMs: number }> = {
  'free-tier': { limit: 30, windowMs: 60_000 },
  'ai-tool': { limit: 20, windowMs: 60_000 },
  strict: { limit: 5, windowMs: 60_000 },
}

function getIp(request: NextRequest): string {
  return (
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ??
    request.headers.get('x-real-ip') ??
    'unknown'
  )
}

const memoryStore = new Map<string, { count: number; reset: number }>()

export async function rateLimitReq(request: NextRequest, preset = 'ai-tool'): Promise<{ ok: boolean; limit: number; remaining: number }> {
  const { limit, windowMs } = PRESETS[preset] ?? PRESETS['ai-tool']
  const key = `${preset}:${getIp(request)}:${request.nextUrl.pathname}`
  const now = Date.now()
  const entry = memoryStore.get(key)

  if (!entry || now > entry.reset) {
    memoryStore.set(key, { count: 1, reset: now + windowMs })
    return { ok: true, limit, remaining: limit - 1 }
  }

  entry.count++
  return { ok: entry.count <= limit, limit, remaining: Math.max(0, limit - entry.count) }
}

export function rateLimitResponse() {
  return Response.json({ error: 'Rate limit exceeded. Try again later.' }, { status: 429 })
}
