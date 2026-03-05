'use client'

import { useState } from 'react'
import type { GeneratedScript } from '@/types'

interface ScriptResultProps {
  script: GeneratedScript
  isPro?: boolean
  onGenerateAnother: () => void
}

export default function ScriptResult({ script, isPro = false, onGenerateAnother }: ScriptResultProps) {
  const [copied, setCopied] = useState(false)
  const [saved, setSaved] = useState(!!script.id)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(script.content)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Fallback for older browsers
      const textarea = document.createElement('textarea')
      textarea.value = script.content
      document.body.appendChild(textarea)
      textarea.select()
      document.execCommand('copy')
      document.body.removeChild(textarea)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const handleExportPDF = async () => {
    // PDF export only for Pro — placeholder implementation
    const { default: jsPDF } = await import('jspdf').catch(() => {
      alert('Export PDF disponible bientôt !')
      return { default: null }
    })
    if (!jsPDF) return
    const doc = new jsPDF()
    const lines = doc.splitTextToSize(script.content, 180)
    doc.setFontSize(14)
    doc.text('ScriptAI — Script TikTok', 10, 15)
    doc.setFontSize(10)
    doc.text(`Niche: ${script.niche} | Format: ${script.format} | Ton: ${script.tone} | Durée: ${script.duration}`, 10, 25)
    doc.setFontSize(11)
    doc.text(lines, 10, 40)
    doc.save(`script-tiktok-${Date.now()}.pdf`)
  }

  // Render formatted sections with colored headers
  const renderFormattedScript = (content: string) => {
    const lines = content.split('\n')
    return lines.map((line, i) => {
      if (line.startsWith('🎬') || line.startsWith('📝') || line.startsWith('🎯') || line.startsWith('💡')) {
        return (
          <div key={i} className="mt-4 mb-1">
            <span className="text-primary font-bold text-base">{line}</span>
          </div>
        )
      }
      if (line.trim() === '') {
        return <div key={i} className="h-2" />
      }
      return (
        <p key={i} className="text-gray-200 leading-relaxed text-sm">
          {line}
        </p>
      )
    })
  }

  return (
    <div className="space-y-4 animate-slide-up">
      {/* Script block */}
      <div className="bg-card border border-border rounded-xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-background/50">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            <span className="text-sm text-gray-400">Script généré</span>
          </div>
          <div className="flex gap-1 text-xs text-gray-500">
            <span className="px-2 py-1 bg-background rounded-md">{script.niche}</span>
            <span className="px-2 py-1 bg-background rounded-md">{script.format}</span>
            <span className="px-2 py-1 bg-background rounded-md">{script.duration}</span>
          </div>
        </div>

        {/* Content */}
        <div className="p-5 font-mono text-sm leading-relaxed max-h-[60vh] overflow-y-auto">
          {renderFormattedScript(script.content)}
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap gap-3">
        <button
          onClick={handleCopy}
          className={`flex-1 min-w-[140px] flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-medium text-sm transition-all ${
            copied
              ? 'bg-green-500/20 text-green-400 border border-green-500/30'
              : 'bg-gradient-primary text-white hover:opacity-90 shadow-lg shadow-primary/20'
          }`}
        >
          {copied ? (
            <>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              Copié !
            </>
          ) : (
            <>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
              Copier le script
            </>
          )}
        </button>

        <button
          onClick={onGenerateAnother}
          className="flex-1 min-w-[140px] flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-medium text-sm bg-card border border-border text-gray-300 hover:border-primary/50 hover:text-white transition-all"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          Générer un autre
        </button>

        {isPro && (
          <button
            onClick={handleExportPDF}
            className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-medium text-sm bg-card border border-border text-gray-300 hover:border-accent/50 hover:text-white transition-all"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            Exporter PDF
          </button>
        )}

        {!saved && (
          <div className="flex items-center gap-1 text-xs text-gray-500 w-full">
            <svg className="w-3 h-3 text-green-400" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
            Script sauvegardé automatiquement
          </div>
        )}
      </div>
    </div>
  )
}
