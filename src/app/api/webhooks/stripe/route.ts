import { headers } from 'next/headers'
import { NextResponse } from 'next/server'
import Stripe from 'stripe'
import { createAdminClient } from '@/lib/supabase/server'

function getStripe() {
  const key = process.env.STRIPE_SECRET_KEY
  if (!key) throw new Error('STRIPE_SECRET_KEY is not configured')
  return new Stripe(key, { apiVersion: '2025-02-24.acacia' })
}

export async function POST(request: Request) {
  const body = await request.text()
  const sig = (await headers()).get('stripe-signature')
  if (!sig) return NextResponse.json({ error: 'Missing signature' }, { status: 400 })

  let event: Stripe.Event
  try {
    const stripe = getStripe()
    event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET ?? '')
  } catch {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
  }

  const supabase = createAdminClient()
  const stripe = getStripe()

  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session
        if (session.mode !== 'payment') break
        const userId = session.metadata?.user_id
        const credits = parseFloat(session.metadata?.credits ?? '0')
        if (userId && credits > 0) {
          await supabase.rpc('add_ai_credit', {
            p_user_id: userId,
            p_amount: credits,
            p_type: 'purchase',
            p_description: 'Stripe credit purchase',
          })
        }
        break
      }
      case 'customer.subscription.updated':
      case 'customer.subscription.created': {
        const sub = event.data.object as Stripe.Subscription
        const userId = sub.metadata?.user_id
        if (!userId) break
        await supabase.from('subscriptions').upsert({
          user_id: userId,
          stripe_subscription_id: sub.id,
          stripe_customer_id: sub.customer as string,
          status: sub.status,
          tier: 'pro',
          current_period_end: new Date(sub.current_period_end * 1000).toISOString(),
        })
        await supabase.from('profiles').update({ tier: 'pro' }).eq('id', userId)
        break
      }
      case 'customer.subscription.deleted': {
        const sub = event.data.object as Stripe.Subscription
        const userId = sub.metadata?.user_id
        if (userId) {
          await supabase.from('profiles').update({ tier: 'free' }).eq('id', userId)
          await supabase.from('subscriptions').update({ status: 'cancelled', tier: 'free' }).eq('user_id', userId)
        }
        break
      }
    }
  } catch (err) {
    console.error('[stripe webhook]', err)
    return NextResponse.json({ error: 'Webhook handler failed' }, { status: 500 })
  }

  return NextResponse.json({ received: true })
}
