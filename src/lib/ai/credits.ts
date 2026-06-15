import { createClient, createAdminClient } from '@/lib/supabase/server'
import { AI_CREDIT_COST } from '@/lib/openai'

export type CreditResult =
  | { success: true; reason: 'deducted' | 'god_mode' }
  | { success: false; reason: 'no_account' | 'insufficient' | 'db_error' }

export async function consumeAICredit(tool: string): Promise<CreditResult> {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { success: false, reason: 'no_account' }

    const { data: profile } = await supabase.from('profiles').select('is_god_mode, email').eq('id', user.id).single()
    if (profile?.is_god_mode) return { success: true, reason: 'god_mode' }

    const admin = createAdminClient()
    const { data: deducted, error } = await admin.rpc('deduct_ai_credit', {
      p_user_id: user.id,
      p_amount: AI_CREDIT_COST,
      p_tool: tool,
    })

    if (error) {
      console.error('[consumeAICredit]', error.message)
      return { success: false, reason: 'db_error' }
    }
    if (!deducted) return { success: false, reason: 'insufficient' }
    return { success: true, reason: 'deducted' }
  } catch (err) {
    console.error('[consumeAICredit]', err)
    return { success: false, reason: 'db_error' }
  }
}

export function creditErrorResponse(result: CreditResult) {
  const messages: Record<string, string> = {
    insufficient: 'Insufficient AI credits. Please top up at /credits.',
    no_account: 'Please sign in to use AI tools.',
    db_error: 'Credit check failed. Try again.',
  }
  return Response.json(
    { error: messages[result.reason] ?? 'Credit check failed', code: result.reason },
    { status: 402 },
  )
}
