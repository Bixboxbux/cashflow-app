'use client'

import { useState, useEffect } from 'react'
import { FormInputs } from './ScriptForm'

export interface Script {
  hook: string
  development: string[]
  insight: string
  cta: string
}

export interface HistoryEntry {
  id: string
  timestamp: number
  inputs: FormInputs
  script: Script
}

interface ScriptOutputProps {
  script: Script | null
  isLoading: boolean
  streamingText: string
  onRegenerate: () => void
  onNewScript: () => void
  history: HistoryEntry[]
  onLoadHistory: (entry: HistoryEntry) => void
  onClearHistory: () => void
}

interface SectionCardProps {
  emoji: string
  label: string
  content: string | string[]
  badgeColor: string
  delay?: number
}

function countWords(text: string): number {
  return text
    .trim()
    .split(/\s+/)
    .filter((w) => w.length > 0).length
}

function readingTime(words: number): string {
  const wpm = 150 // average speaking pace
  const seconds = Math.round((words / wpm) * 60)
  if (seconds < 60) return `~${seconds}s`
  return `~${Math.floor(seconds / 60)}m ${seconds % 60}s`
}

function CopyButton({ text, label = 'Copy' }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Fallback
      const el = document.createElement('textarea')
      el.value = text
      document.body.appendChild(el)
      el.select()
      document.execCommand('copy')
      document.body.removeChild(el)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  return (
    <button
      onClick={handleCopy}
      className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-[#2d2d3d] hover:bg-[#3d3d50] text-[#94a3b8] hover:text-[#f8fafc] transition-all duration-200"
    >
      {copied ? (
        <>
          <svg className="w-3.5 h-3.5 text-[#10b981]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
          <span className="text-[#10b981]">Copied!</span>
        </>
      ) : (
        <>
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
          </svg>
          {label}
        </>
      )}
    </button>
  )
}

function SectionCard({ emoji, label, content, badgeColor, delay = 0 }: SectionCardProps) {
  const text = Array.isArray(content) ? content.join(' ') : content
  const words = countWords(text)
  const time = readingTime(words)

  const fullText = Array.isArray(content)
    ? content.map((b, i) => `Beat ${i + 1}: ${b}`).join('\n')
    : content

  return (
    <div
      className="animate-fade-in rounded-2xl p-5 border border-[#2d2d3d] relative overflow-hidden"
      style={{
        background: 'rgba(28, 28, 39, 0.8)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        animationDelay: `${delay}ms`,
        animationFillMode: 'both',
      }}
    >
      {/* Subtle glow on top-left */}
      <div
        className="absolute -top-12 -left-12 w-32 h-32 rounded-full opacity-10 blur-2xl"
        style={{ background: badgeColor }}
      />

      <div className="relative">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <span className="text-lg">{emoji}</span>
            <span
              className="text-xs font-semibold px-3 py-1 rounded-full"
              style={{
                background: `${badgeColor}22`,
                color: badgeColor,
                border: `1px solid ${badgeColor}44`,
              }}
            >
              {label}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs text-[#94a3b8]">
              {words}w · {time}
            </span>
            <CopyButton text={fullText} />
          </div>
        </div>

        {/* Content */}
        {Array.isArray(content) ? (
          <div className="space-y-3">
            {content.map((beat, i) => (
              <div key={i} className="flex gap-3">
                <span
                  className="flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold mt-0.5"
                  style={{ background: `${badgeColor}22`, color: badgeColor }}
                >
                  {i + 1}
                </span>
                <p className="text-[#f8fafc] text-sm leading-relaxed">{beat}</p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-[#f8fafc] text-sm leading-relaxed">{content}</p>
        )}
      </div>
    </div>
  )
}

function SkeletonCard() {
  return (
    <div
      className="rounded-2xl p-5 border border-[#2d2d3d]"
      style={{ background: 'rgba(28, 28, 39, 0.8)' }}
    >
      <div className="flex items-center gap-2 mb-4">
        <div className="w-7 h-7 rounded-full bg-[#2d2d3d] animate-skeleton" />
        <div className="w-24 h-5 rounded-full bg-[#2d2d3d] animate-skeleton" />
      </div>
      <div className="space-y-2">
        <div className="w-full h-4 rounded bg-[#2d2d3d] animate-skeleton" />
        <div className="w-5/6 h-4 rounded bg-[#2d2d3d] animate-skeleton" />
        <div className="w-4/6 h-4 rounded bg-[#2d2d3d] animate-skeleton" />
      </div>
    </div>
  )
}

function HistoryDrawer({
  isOpen,
  onClose,
  history,
  onLoad,
  onClear,
}: {
  isOpen: boolean
  onClose: () => void
  history: HistoryEntry[]
  onLoad: (entry: HistoryEntry) => void
  onClear: () => void
}) {
  return (
    <>
      {/* Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-40 backdrop-blur-sm"
          onClick={onClose}
        />
      )}

      {/* Drawer */}
      <div
        className="fixed top-0 right-0 h-full w-full max-w-sm z-50 flex flex-col border-l border-[#2d2d3d] transition-transform duration-300 ease-out"
        style={{
          background: '#13131a',
          transform: isOpen ? 'translateX(0)' : 'translateX(100%)',
        }}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-[#2d2d3d]">
          <h3 className="font-semibold text-[#f8fafc]">Script History</h3>
          <div className="flex items-center gap-2">
            {history.length > 0 && (
              <button
                onClick={onClear}
                className="text-xs text-[#94a3b8] hover:text-red-400 transition-colors px-2 py-1 rounded hover:bg-red-400/10"
              >
                Clear all
              </button>
            )}
            <button
              onClick={onClose}
              className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-[#1c1c27] text-[#94a3b8] hover:text-[#f8fafc] transition-colors"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {history.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center py-12">
              <div className="text-4xl mb-3">📝</div>
              <p className="text-[#94a3b8] text-sm">No scripts generated yet.</p>
              <p className="text-[#94a3b8] text-xs mt-1">
                Your last 5 scripts will appear here.
              </p>
            </div>
          ) : (
            history.map((entry) => (
              <button
                key={entry.id}
                onClick={() => {
                  onLoad(entry)
                  onClose()
                }}
                className="w-full text-left p-4 rounded-xl border border-[#2d2d3d] hover:border-[#7c3aed]/50 hover:bg-[#1c1c27] transition-all duration-200 group"
              >
                <div className="flex items-start justify-between gap-2 mb-2">
                  <span className="text-xs font-medium text-[#7c3aed]">
                    {entry.inputs.niche} · {entry.inputs.duration} · {entry.inputs.tone}
                  </span>
                  <span className="text-xs text-[#94a3b8] flex-shrink-0">
                    {new Date(entry.timestamp).toLocaleDateString()}
                  </span>
                </div>
                <p className="text-sm text-[#f8fafc] line-clamp-2 leading-relaxed">
                  {entry.inputs.idea}
                </p>
                <p className="text-xs text-[#94a3b8] mt-2 italic line-clamp-1">
                  Hook: {entry.script.hook}
                </p>
              </button>
            ))
          )}
        </div>
      </div>
    </>
  )
}

export default function ScriptOutput({
  script,
  isLoading,
  streamingText,
  onRegenerate,
  onNewScript,
  history,
  onLoadHistory,
  onClearHistory,
}: ScriptOutputProps) {
  const [historyOpen, setHistoryOpen] = useState(false)

  // Total word count
  const totalWords = script
    ? countWords(script.hook) +
      countWords(script.development.join(' ')) +
      countWords(script.insight) +
      countWords(script.cta)
    : 0

  const totalTime = script ? readingTime(totalWords) : ''

  // Build full script text for copy
  const fullScriptText = script
    ? [
        `🎣 HOOK\n${script.hook}`,
        `\n📖 DEVELOPMENT\n${script.development.map((b, i) => `${i + 1}. ${b}`).join('\n')}`,
        `\n💡 INSIGHT\n${script.insight}`,
        `\n📣 CTA\n${script.cta}`,
      ].join('\n')
    : ''

  if (!isLoading && !script) {
    return (
      <div className="flex flex-col items-center justify-center h-full min-h-[400px] text-center py-12">
        {/* History button when empty */}
        <div className="w-full flex justify-end mb-6">
          <button
            onClick={() => setHistoryOpen(true)}
            className="flex items-center gap-2 px-4 py-2 text-sm text-[#94a3b8] hover:text-[#f8fafc] border border-[#2d2d3d] hover:border-[#7c3aed]/50 rounded-xl transition-all duration-200 hover:bg-[#1c1c27]"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            History ({history.length})
          </button>
        </div>

        <div
          className="w-24 h-24 rounded-2xl flex items-center justify-center text-4xl mb-4"
          style={{ background: 'rgba(124, 58, 237, 0.1)', border: '1px solid rgba(124, 58, 237, 0.2)' }}
        >
          ✨
        </div>
        <h3 className="text-lg font-semibold text-[#f8fafc] mb-2">
          Your script will appear here
        </h3>
        <p className="text-sm text-[#94a3b8] max-w-xs">
          Fill in the form and click &quot;Generate my script&quot; to create your TikTok script in seconds.
        </p>

        <HistoryDrawer
          isOpen={historyOpen}
          onClose={() => setHistoryOpen(false)}
          history={history}
          onLoad={onLoadHistory}
          onClear={onClearHistory}
        />
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Top bar */}
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-medium text-[#94a3b8]">
          {isLoading ? (
            <span className="flex items-center gap-2">
              <span
                className="inline-block w-2 h-2 rounded-full bg-[#7c3aed] animate-pulse"
              />
              Generating your script...
            </span>
          ) : (
            <span>
              {totalWords} words · {totalTime} to speak
            </span>
          )}
        </h2>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setHistoryOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-[#94a3b8] hover:text-[#f8fafc] border border-[#2d2d3d] hover:border-[#7c3aed]/50 rounded-lg transition-all duration-200 hover:bg-[#1c1c27]"
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            History ({history.length})
          </button>
          {script && !isLoading && (
            <CopyButton text={fullScriptText} label="Copy all" />
          )}
        </div>
      </div>

      {/* Loading skeletons */}
      {isLoading && (
        <div className="space-y-4">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      )}

      {/* Script cards */}
      {script && !isLoading && (
        <>
          <SectionCard
            emoji="🎣"
            label="Hook"
            content={script.hook}
            badgeColor="#7c3aed"
            delay={0}
          />
          <SectionCard
            emoji="📖"
            label="Story / Development"
            content={script.development}
            badgeColor="#3b82f6"
            delay={100}
          />
          <SectionCard
            emoji="💡"
            label="Value / Insight"
            content={script.insight}
            badgeColor="#06b6d4"
            delay={200}
          />
          <SectionCard
            emoji="📣"
            label="CTA / Outro"
            content={script.cta}
            badgeColor="#10b981"
            delay={300}
          />

          {/* Action buttons */}
          <div className="flex gap-3 pt-2">
            <button
              onClick={onRegenerate}
              className="flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl border border-[#7c3aed]/40 text-[#7c3aed] hover:bg-[#7c3aed]/10 text-sm font-medium transition-all duration-200"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              Regenerate
            </button>
            <button
              onClick={onNewScript}
              className="flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl border border-[#2d2d3d] text-[#94a3b8] hover:text-[#f8fafc] hover:border-[#94a3b8]/50 hover:bg-[#1c1c27] text-sm font-medium transition-all duration-200"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
              </svg>
              New script
            </button>
          </div>
        </>
      )}

      <HistoryDrawer
        isOpen={historyOpen}
        onClose={() => setHistoryOpen(false)}
        history={history}
        onLoad={onLoadHistory}
        onClear={onClearHistory}
      />
    </div>
  )
}
