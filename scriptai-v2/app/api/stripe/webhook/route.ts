import { NextRequest, NextResponse } from 'next/server'
import { stripe } from '@/lib/stripe'
import { createServiceClient } from '@/lib/supabase/server'
import Stripe from 'stripe'

export async function POST(request: NextRequest) {
  const body = await request.text()
  const signature = request.headers.get('stripe-signature')

  if (!signature) {
    return NextResponse.json({ error: 'Signature manquante.' }, { status: 400 })
  }

  let event: Stripe.Event

  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    )
  } catch (error) {
    console.error('Webhook signature verification failed:', error)
    return NextResponse.json({ error: 'Signature invalide.' }, { status: 400 })
  }

  const supabase = createServiceClient()

  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session
        const userId = session.metadata?.user_id
        const priceType = session.metadata?.price_type

        if (!userId) break

        if (priceType === 'pro') {
          await supabase
            .from('profiles')
            .update({
              plan: 'pro',
              credits_remaining: 999999,
              stripe_customer_id: session.customer as string,
              stripe_subscription_id: session.subscription as string,
              updated_at: new Date().toISOString(),
            })
            .eq('id', userId)
        } else if (priceType === 'starter') {
          const { data: profile } = await supabase
            .from('profiles')
            .select('credits_remaining, plan')
            .eq('id', userId)
            .single()

          const currentCredits = profile?.credits_remaining ?? 0
          const newCredits = profile?.plan === 'free' ? 20 : currentCredits + 20

          await supabase
            .from('profiles')
            .update({
              plan: 'starter',
              credits_remaining: newCredits,
              stripe_customer_id: session.customer as string,
              updated_at: new Date().toISOString(),
            })
            .eq('id', userId)
        }
        break
      }

      case 'customer.subscription.deleted': {
        const subscription = event.data.object as Stripe.Subscription
        const customerId = subscription.customer as string

        await supabase
          .from('profiles')
          .update({
            plan: 'free',
            credits_remaining: 3,
            stripe_subscription_id: null,
            updated_at: new Date().toISOString(),
          })
          .eq('stripe_customer_id', customerId)
        break
      }

      case 'customer.subscription.updated': {
        const subscription = event.data.object as Stripe.Subscription
        const customerId = subscription.customer as string
        const status = subscription.status

        if (status === 'active') {
          await supabase
            .from('profiles')
            .update({
              plan: 'pro',
              stripe_subscription_id: subscription.id,
              updated_at: new Date().toISOString(),
            })
            .eq('stripe_customer_id', customerId)
        } else if (status === 'canceled' || status === 'unpaid') {
          await supabase
            .from('profiles')
            .update({
              plan: 'free',
              credits_remaining: 3,
              stripe_subscription_id: null,
              updated_at: new Date().toISOString(),
            })
            .eq('stripe_customer_id', customerId)
        }
        break
      }

      default:
        console.log(`Unhandled event: ${event.type}`)
    }
  } catch (error) {
    console.error('Webhook handler error:', error)
    return NextResponse.json({ error: 'Erreur de traitement.' }, { status: 500 })
  }

  return NextResponse.json({ received: true })
}
