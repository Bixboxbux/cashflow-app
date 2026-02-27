'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import ScriptForm, { FormInputs } from '@/components/ScriptForm'
import ScriptOutput, { Script, HistoryEntry } from '@/components/ScriptOutput'

const HISTORY_KEY = 'scriptai_history'
const MAX_HISTORY = 5

function Toast({ message, onDismiss }: { message: string; onDismiss: () => void }) {
  useEffect(() => {
    const timer = setTimeout(onDismiss, 4000)
    return () => clearTimeout(timer)
  }, [onDismiss])

  return (
    <div
      className="fixed bottom-6 right-6 z-50 flex items-center gap-3 px-4 py-3 rounded-xl border border-red-500/30 text-sm font-medium text-red-400 shadow-2xl animate-fade-in max-w-sm"
      style={{ background: 'rgba(19, 19, 26, 0.95)', backdropFilter: 'blur(12px)' }}
    >
      <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
      </svg>
      <span>{message}</span>
      <button
        onClick={onDismiss}
        className="ml-2 hover:text-red-300 transition-colors flex-shrink-0"
      >
        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>
  )
}

export default function Home() {
  const [inputs, setInputs] = useState<FormInputs>({
    idea: '',
    niche: '',
    duration: '',
    tone: '',
  })
  const [script, setScript] = useState<Script | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [streamingText, setStreamingText] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [history, setHistory] = useState<HistoryEntry[]>([])
  const outputRef = useRef<HTMLDivElement>(null)

  // Load history from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem(HISTORY_KEY)
      if (stored) {
        setHistory(JSON.parse(stored))
      }
    } catch {
      // ignore
    }
  }, [])

  const saveToHistory = useCallback((inputs: FormInputs, script: Script) => {
    const entry: HistoryEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      timestamp: Date.now(),
      inputs,
      script,
    }
    setHistory((prev) => {
      const updated = [entry, ...prev].slice(0, MAX_HISTORY)
      try {
        localStorage.setItem(HISTORY_KEY, JSON.stringify(updated))
      } catch {
        // ignore
      }
      return updated
    })
  }, [])

  const generateScript = useCallback(async (formInputs: FormInputs) => {
    setIsLoading(true)
    setScript(null)
    setStreamingText('')
    setError(null)

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formInputs),
      })

      if (!response.ok) {
        const data = await response.json().catch(() => ({ error: 'Unknown error' }))
        throw new Error(data.error || `Request failed (${response.status})`)
      }

      const reader = response.body!.getReader()
      const decoder = new TextDecoder()
      let fullText = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        const chunk = decoder.decode(value, { stream: true })
        fullText += chunk
        setStreamingText(fullText)
      }

      // Clean up potential markdown code fences
      const cleaned = fullText
        .replace(/^```json\s*/i, '')
        .replace(/^```\s*/i, '')
        .replace(/\s*```$/i, '')
        .trim()

      const parsed: Script = JSON.parse(cleaned)

      // Validate structure
      if (
        typeof parsed.hook !== 'string' ||
        !Array.isArray(parsed.development) ||
        typeof parsed.insight !== 'string' ||
        typeof parsed.cta !== 'string'
      ) {
        throw new Error('Invalid script format received from AI.')
      }

      setScript(parsed)
      saveToHistory(formInputs, parsed)

      // Auto-scroll to output
      setTimeout(() => {
        outputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }, 100)
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Failed to generate script. Please try again.'
      setError(message)
    } finally {
      setIsLoading(false)
      setStreamingText('')
    }
  }, [saveToHistory])

  const handleSubmit = () => {
    generateScript(inputs)
  }

  const handleRegenerate = () => {
    generateScript(inputs)
  }

  const handleNewScript = () => {
    setScript(null)
    setStreamingText('')
    setError(null)
    setInputs({ idea: '', niche: '', duration: '', tone: '' })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleLoadHistory = (entry: HistoryEntry) => {
    setInputs(entry.inputs)
    setScript(entry.script)
    setTimeout(() => {
      outputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 100)
  }

  const handleClearHistory = () => {
    setHistory([])
    try {
      localStorage.removeItem(HISTORY_KEY)
    } catch {
      // ignore
    }
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#0a0a0f' }}>
      {/* Background decoration */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div
          className="absolute top-0 left-1/4 w-96 h-96 rounded-full blur-3xl opacity-10"
          style={{ background: 'radial-gradient(circle, #7c3aed 0%, transparent 70%)' }}
        />
        <div
          className="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full blur-3xl opacity-8"
          style={{ background: 'radial-gradient(circle, #06b6d4 0%, transparent 70%)' }}
        />
      </div>

      {/* Sticky header */}
      <header
        className="sticky top-0 z-30 border-b border-[#2d2d3d]"
        style={{ background: 'rgba(10, 10, 15, 0.9)', backdropFilter: 'blur(12px)' }}
      >
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold gradient-text leading-none">
              ScriptAI
            </h1>
            <p className="text-xs text-[#94a3b8] mt-0.5">
              Viral TikTok scripts, instantly
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span
              className="hidden sm:flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full border border-[#2d2d3d] text-[#94a3b8]"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#10b981] inline-block" />
              Powered by Claude AI
            </span>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="relative max-w-5xl mx-auto px-4 sm:px-6 py-8 lg:py-12">
        {/* Hero */}
        <div className="text-center mb-10">
          <h2 className="text-3xl sm:text-4xl font-bold text-[#f8fafc] mb-3">
            Generate viral TikTok scripts{' '}
            <span className="gradient-text">in seconds</span>
          </h2>
          <p className="text-[#94a3b8] text-base sm:text-lg max-w-xl mx-auto">
            Describe your idea, pick your niche, and let AI craft a complete,
            structured script ready to record.
          </p>
        </div>

        {/* Two-column layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 items-start">
          {/* Left: Form */}
          <div
            className="rounded-2xl p-6 border border-[#2d2d3d]"
            style={{ background: 'rgba(19, 19, 26, 0.9)', backdropFilter: 'blur(8px)' }}
          >
            <div className="flex items-center gap-2 mb-6">
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center text-sm"
                style={{ background: 'rgba(124, 58, 237, 0.2)' }}
              >
                ✍️
              </div>
              <h3 className="font-semibold text-[#f8fafc]">Script settings</h3>
            </div>
            <ScriptForm
              inputs={inputs}
              onChange={setInputs}
              onSubmit={handleSubmit}
              isLoading={isLoading}
            />
          </div>

          {/* Right: Output */}
          <div ref={outputRef}>
            <ScriptOutput
              script={script}
              isLoading={isLoading}
              streamingText={streamingText}
              onRegenerate={handleRegenerate}
              onNewScript={handleNewScript}
              history={history}
              onLoadHistory={handleLoadHistory}
              onClearHistory={handleClearHistory}
            />
          </div>
        </div>

        {/* Footer */}
        <div className="mt-16 pt-8 border-t border-[#2d2d3d] text-center">
          <p className="text-xs text-[#94a3b8]">
            ScriptAI · Built with Next.js &amp; Claude AI ·{' '}
            <span className="gradient-text font-medium">Made for creators</span>
          </p>
        </div>
      </main>

      {/* Error toast */}
      {error && (
        <Toast message={error} onDismiss={() => setError(null)} />
      )}
    </div>
  )
}
