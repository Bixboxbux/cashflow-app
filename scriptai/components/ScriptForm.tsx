'use client'

import NicheSelector from './NicheSelector'

export interface FormInputs {
  idea: string
  niche: string
  duration: string
  tone: string
}

interface ScriptFormProps {
  inputs: FormInputs
  onChange: (inputs: FormInputs) => void
  onSubmit: () => void
  isLoading: boolean
}

const DURATIONS = [
  { value: '15s', label: '15 seconds' },
  { value: '30s', label: '30 seconds' },
  { value: '60s', label: '60 seconds' },
]

const TONES = ['Entertaining', 'Educational', 'Inspirational', 'Controversial']

const selectStyles =
  'w-full px-4 py-3 rounded-xl bg-[#1c1c27] border border-[#2d2d3d] text-[#f8fafc] text-sm focus:outline-none focus:ring-2 focus:ring-[#7c3aed] focus:border-transparent transition-all duration-200 appearance-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed'

const selectArrow = {
  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%2394a3b8' d='M10.293 3.293L6 7.586 1.707 3.293A1 1 0 00.293 4.707l5 5a1 1 0 001.414 0l5-5a1 1 0 10-1.414-1.414z'/%3E%3C/svg%3E")`,
  backgroundRepeat: 'no-repeat' as const,
  backgroundPosition: 'right 16px center',
  paddingRight: '40px',
}

export default function ScriptForm({ inputs, onChange, onSubmit, isLoading }: ScriptFormProps) {
  const charCount = inputs.idea.length
  const isOverLimit = charCount > 300
  const isFormValid =
    inputs.idea.trim().length > 0 &&
    inputs.niche !== '' &&
    inputs.duration !== '' &&
    inputs.tone !== '' &&
    !isOverLimit

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (isFormValid && !isLoading) {
      onSubmit()
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Idea textarea */}
      <div className="space-y-2">
        <label className="block text-sm font-medium text-[#f8fafc]">
          Describe your video idea
        </label>
        <div className="relative">
          <textarea
            value={inputs.idea}
            onChange={(e) => onChange({ ...inputs, idea: e.target.value })}
            placeholder="e.g. Why most people never get rich despite working hard their whole life..."
            rows={4}
            maxLength={350}
            disabled={isLoading}
            className="w-full px-4 py-3 rounded-xl bg-[#1c1c27] border border-[#2d2d3d] text-[#f8fafc] text-sm placeholder-[#94a3b8] focus:outline-none focus:ring-2 focus:ring-[#7c3aed] focus:border-transparent transition-all duration-200 resize-none disabled:opacity-50 disabled:cursor-not-allowed"
          />
          <div
            className={`absolute bottom-3 right-3 text-xs font-mono transition-colors ${
              isOverLimit
                ? 'text-red-400'
                : charCount > 250
                ? 'text-yellow-400'
                : 'text-[#94a3b8]'
            }`}
          >
            {charCount}/300
          </div>
        </div>
        {isOverLimit && (
          <p className="text-xs text-red-400">
            Your idea is {charCount - 300} characters over the limit.
          </p>
        )}
      </div>

      {/* Niche */}
      <div className="space-y-2">
        <label className="block text-sm font-medium text-[#f8fafc]">Niche</label>
        <NicheSelector
          value={inputs.niche}
          onChange={(niche) => onChange({ ...inputs, niche })}
          disabled={isLoading}
        />
      </div>

      {/* Duration & Tone in 2 columns */}
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="block text-sm font-medium text-[#f8fafc]">Duration</label>
          <select
            value={inputs.duration}
            onChange={(e) => onChange({ ...inputs, duration: e.target.value })}
            disabled={isLoading}
            className={selectStyles}
            style={selectArrow}
          >
            <option value="" disabled>
              Select...
            </option>
            {DURATIONS.map((d) => (
              <option key={d.value} value={d.value} className="bg-[#1c1c27]">
                {d.label}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-[#f8fafc]">Tone</label>
          <select
            value={inputs.tone}
            onChange={(e) => onChange({ ...inputs, tone: e.target.value })}
            disabled={isLoading}
            className={selectStyles}
            style={selectArrow}
          >
            <option value="" disabled>
              Select...
            </option>
            {TONES.map((t) => (
              <option key={t} value={t} className="bg-[#1c1c27]">
                {t}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Submit button */}
      <button
        type="submit"
        disabled={!isFormValid || isLoading}
        className="w-full py-4 px-6 rounded-xl font-semibold text-white text-sm relative overflow-hidden transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed group"
        style={{
          background: isFormValid && !isLoading
            ? 'linear-gradient(135deg, #7c3aed 0%, #06b6d4 100%)'
            : '#2d2d3d',
        }}
      >
        {isLoading ? (
          <span className="flex items-center justify-center gap-2">
            <svg
              className="animate-spin h-4 w-4"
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
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
            Generating...
          </span>
        ) : (
          <span className="flex items-center justify-center gap-2">
            Generate my script ✨
          </span>
        )}
        {isFormValid && !isLoading && (
          <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-10 transition-opacity duration-200 rounded-xl" />
        )}
      </button>
    </form>
  )
}
