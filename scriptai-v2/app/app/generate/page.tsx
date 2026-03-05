'use client'

import { useState } from 'react'
import ScriptForm from '@/components/ScriptForm'
import ScriptResult from '@/components/ScriptResult'
import type { ScriptFormData, GeneratedScript } from '@/types'

export default function GeneratePage() {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [generatedScript, setGeneratedScript] = useState<GeneratedScript | null>(null)

  const handleGenerate = async (formData: ScriptFormData) => {
    setIsLoading(true)
    setError(null)
    setGeneratedScript(null)

    try {
      const niche =
        formData.niche === 'Autre' && formData.customNiche?.trim()
          ? formData.customNiche.trim()
          : formData.niche

      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          niche,
          format: formData.format,
          tone: formData.tone,
          duration: formData.duration,
          subject: formData.subject,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.error || 'Une erreur est survenue. Réessaie.')
        return
      }

      setGeneratedScript({
        id: data.scriptId,
        content: data.script,
        niche: niche,
        format: formData.format,
        tone: formData.tone,
        duration: formData.duration,
        subject: formData.subject,
      })
    } catch {
      setError('Erreur de connexion. Vérifie ta connexion internet.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleReset = () => {
    setGeneratedScript(null)
    setError(null)
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-2xl mx-auto px-4 py-10">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">
            Génère ton script TikTok ✨
          </h1>
          <p className="text-gray-400">
            Configure ton script en quelques secondes, l'IA s'occupe du reste.
          </p>
        </div>

        {/* Error message */}
        {error && (
          <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm flex items-start gap-2">
            <svg className="w-4 h-4 mt-0.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            {error}
          </div>
        )}

        {/* Form or Result */}
        <div className="bg-card border border-border rounded-2xl p-6">
          {generatedScript ? (
            <ScriptResult
              script={generatedScript}
              onGenerateAnother={handleReset}
            />
          ) : (
            <ScriptForm onGenerate={handleGenerate} isLoading={isLoading} />
          )}
        </div>

        {/* Info banner for non-auth users */}
        <div className="mt-6 p-4 rounded-xl bg-primary/5 border border-primary/10 text-sm text-gray-400 text-center">
          💡 Crée un compte gratuit pour sauvegarder tes scripts et obtenir 3 générations par jour.
          <a href="/signup" className="text-primary hover:text-primary-light ml-1 font-medium">
            S'inscrire →
          </a>
        </div>
      </div>
    </div>
  )
}
