import OpenAI from 'openai'

export const MODELS = {
  chat: 'gpt-4o-mini',
  embedding: 'text-embedding-3-small',
} as const

export function getOpenAI() {
  const key = process.env.OPENAI_API_KEY
  if (!key) throw new Error('OPENAI_API_KEY is not configured')
  return new OpenAI({ apiKey: key })
}

export const AI_CREDIT_COST = 0.1
