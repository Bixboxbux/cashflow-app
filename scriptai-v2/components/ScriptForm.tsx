'use client'

import { useState } from 'react'
import type { ScriptFormData, Niche, Format, Tone, Duration } from '@/types'

const NICHES: Niche[] = [
  'IA & Tech',
  'Business & Entrepreneuriat',
  'Développement personnel',
  'Fitness & Santé',
  'Finance & Investissement',
  'Cuisine',
  'Gaming',
  'Éducation',
  'Mode & Beauté',
  'Autre',
]

const FORMATS: Format[] = [
  'Face caméra',
  'Voix off',
  'Carousel / Slides',
  'Storytelling / Narration',
]

const TONES: Tone[] = [
  'Éducatif',
  'Humoristique',
  'Dramatique / Suspense',
  'Motivant',
  'Conversationnel',
]

const DURATIONS: Duration[] = [
  '15 secondes',
  '30 secondes',
  '60 secondes',
  '90 secondes+',
]

interface ScriptFormProps {
  onGenerate: (data: ScriptFormData) => void
  isLoading: boolean
}

export default function ScriptForm({ onGenerate, isLoading }: ScriptFormProps) {
  const [formData, setFormData] = useState<ScriptFormData>({
    niche: '',
    customNiche: '',
    format: '',
    tone: '',
    duration: '',
    subject: '',
  })

  const isFormValid =
    formData.niche !== '' &&
    formData.format !== '' &&
    formData.tone !== '' &&
    formData.duration !== '' &&
    (formData.niche !== 'Autre' || (formData.customNiche?.trim() ?? '') !== '')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!isFormValid || isLoading) return
    onGenerate(formData)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Niche */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          Niche <span className="text-primary">*</span>
        </label>
        <select
          value={formData.niche}
          onChange={(e) =>
            setFormData({ ...formData, niche: e.target.value as Niche | '', customNiche: '' })
          }
          className="w-full bg-card border border-border rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all appearance-none cursor-pointer"
          required
        >
          <option value="">Sélectionne ta niche…</option>
          {NICHES.map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </select>
        {formData.niche === 'Autre' && (
          <input
            type="text"
            placeholder="Précise ta niche (ex: Développement web, Voyage…)"
            value={formData.customNiche}
            onChange={(e) => setFormData({ ...formData, customNiche: e.target.value })}
            className="mt-2 w-full bg-card border border-border rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
            required
          />
        )}
      </div>

      {/* Format */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          Format <span className="text-primary">*</span>
        </label>
        <div className="grid grid-cols-2 gap-2">
          {FORMATS.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFormData({ ...formData, format: f })}
              className={`px-4 py-3 rounded-xl text-sm font-medium transition-all border ${
                formData.format === f
                  ? 'bg-gradient-primary border-transparent text-white shadow-lg shadow-primary/20'
                  : 'bg-card border-border text-gray-300 hover:border-primary/50 hover:text-white'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Ton */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          Ton <span className="text-primary">*</span>
        </label>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {TONES.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setFormData({ ...formData, tone: t })}
              className={`px-4 py-3 rounded-xl text-sm font-medium transition-all border ${
                formData.tone === t
                  ? 'bg-gradient-primary border-transparent text-white shadow-lg shadow-primary/20'
                  : 'bg-card border-border text-gray-300 hover:border-primary/50 hover:text-white'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Durée */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          Durée cible <span className="text-primary">*</span>
        </label>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {DURATIONS.map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setFormData({ ...formData, duration: d })}
              className={`px-4 py-3 rounded-xl text-sm font-medium transition-all border ${
                formData.duration === d
                  ? 'bg-gradient-primary border-transparent text-white shadow-lg shadow-primary/20'
                  : 'bg-card border-border text-gray-300 hover:border-primary/50 hover:text-white'
              }`}
            >
              {d}
            </button>
          ))}
        </div>
      </div>

      {/* Sujet */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          Sujet <span className="text-gray-500">(optionnel)</span>
        </label>
        <input
          type="text"
          placeholder="Ex: 3 outils IA gratuits que personne ne connaît"
          value={formData.subject}
          onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
          className="w-full bg-card border border-border rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
        />
      </div>

      {/* Submit */}
      <button
        type="submit"
        disabled={!isFormValid || isLoading}
        className={`w-full py-4 rounded-xl font-semibold text-white transition-all ${
          isFormValid && !isLoading
            ? 'bg-gradient-primary hover:opacity-90 shadow-lg shadow-primary/25 active:scale-[0.98]'
            : 'bg-gray-700 text-gray-500 cursor-not-allowed'
        }`}
      >
        {isLoading ? (
          <span className="flex items-center justify-center gap-2">
            <svg
              className="animate-spin h-5 w-5"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
              />
            </svg>
            Génération en cours…
          </span>
        ) : (
          'Générer mon script ✨'
        )}
      </button>
    </form>
  )
}
