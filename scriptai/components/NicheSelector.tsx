'use client'

interface NicheSelectorProps {
  value: string
  onChange: (value: string) => void
  disabled?: boolean
}

const NICHES = [
  'Motivation',
  'Finance & Money',
  'Tech & AI',
  'Fitness',
  'Relationships',
  'Productivity',
  'Gaming',
  'Fashion & Beauty',
  'Food',
  'Travel',
  'Business & Entrepreneurship',
  'Self-improvement',
  'Humor & Memes',
]

export default function NicheSelector({ value, onChange, disabled }: NicheSelectorProps) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      disabled={disabled}
      className="w-full px-4 py-3 rounded-xl bg-[#1c1c27] border border-[#2d2d3d] text-[#f8fafc] text-sm focus:outline-none focus:ring-2 focus:ring-[#7c3aed] focus:border-transparent transition-all duration-200 appearance-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
      style={{
        backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%2394a3b8' d='M10.293 3.293L6 7.586 1.707 3.293A1 1 0 00.293 4.707l5 5a1 1 0 001.414 0l5-5a1 1 0 10-1.414-1.414z'/%3E%3C/svg%3E")`,
        backgroundRepeat: 'no-repeat',
        backgroundPosition: 'right 16px center',
        paddingRight: '40px',
      }}
    >
      <option value="" disabled>
        Select a niche...
      </option>
      {NICHES.map((niche) => (
        <option key={niche} value={niche} className="bg-[#1c1c27]">
          {niche}
        </option>
      ))}
    </select>
  )
}
