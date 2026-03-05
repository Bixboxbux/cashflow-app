export type Niche =
  | 'IA & Tech'
  | 'Business & Entrepreneuriat'
  | 'Développement personnel'
  | 'Fitness & Santé'
  | 'Finance & Investissement'
  | 'Cuisine'
  | 'Gaming'
  | 'Éducation'
  | 'Mode & Beauté'
  | 'Autre'

export type Format =
  | 'Face caméra'
  | 'Voix off'
  | 'Carousel / Slides'
  | 'Storytelling / Narration'

export type Tone =
  | 'Éducatif'
  | 'Humoristique'
  | 'Dramatique / Suspense'
  | 'Motivant'
  | 'Conversationnel'

export type Duration =
  | '15 secondes'
  | '30 secondes'
  | '60 secondes'
  | '90 secondes+'

export interface ScriptFormData {
  niche: Niche | ''
  customNiche?: string
  format: Format | ''
  tone: Tone | ''
  duration: Duration | ''
  subject?: string
}

export interface GeneratedScript {
  id?: string
  content: string
  niche: string
  format: string
  tone: string
  duration: string
  subject?: string
  createdAt?: string
}

export type Plan = 'free' | 'pro' | 'starter'

export interface UserProfile {
  id: string
  email: string
  plan: Plan
  creditsRemaining: number
  creditsResetAt: string | null
  stripeCustomerId: string | null
  stripeSubscriptionId: string | null
  createdAt: string
  updatedAt: string
}

export interface GenerateRequest {
  niche: string
  format: string
  tone: string
  duration: string
  subject?: string
}

export interface GenerateResponse {
  script: string
  scriptId?: string
  creditsRemaining: number
}

export interface ApiError {
  error: string
  code?: string
}
