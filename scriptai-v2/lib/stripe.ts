import Stripe from 'stripe'

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2024-06-20',
  typescript: true,
})

export const STRIPE_PRICES = {
  PRO_MONTHLY: process.env.NEXT_PUBLIC_STRIPE_PRICE_PRO_MONTHLY || '',
  STARTER_PACK: process.env.NEXT_PUBLIC_STRIPE_PRICE_STARTER_PACK || '',
}

export const PLANS = {
  free: {
    name: 'Gratuit',
    price: 0,
    credits: 3,
    description: '3 générations par jour',
  },
  pro: {
    name: 'Pro',
    price: 9.99,
    credits: -1, // illimité
    description: 'Générations illimitées',
  },
  starter: {
    name: 'Pack Starter',
    price: 4.99,
    credits: 20,
    description: '20 crédits à vie',
  },
}
