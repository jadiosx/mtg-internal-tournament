import type { ColorIdentity } from '../../types/player'

const COLOR_CONFIG: Record<ColorIdentity, { bg: string; label: string; symbol: string }> = {
  W: { bg: '#f8f5e0', label: 'White', symbol: '☀' },
  U: { bg: '#1a5fa8', label: 'Blue', symbol: '💧' },
  B: { bg: '#3d2a4a', label: 'Black', symbol: '💀' },
  R: { bg: '#c0392b', label: 'Red', symbol: '🔥' },
  G: { bg: '#1a6b3a', label: 'Green', symbol: '🌲' },
}

interface Props {
  colors: ColorIdentity[]
  size?: 'sm' | 'md'
}

export default function ColorIdentityBadge({ colors, size = 'sm' }: Props) {
  if (colors.length === 0) return null

  const dim = size === 'sm' ? 'w-4 h-4 text-xs' : 'w-6 h-6 text-sm'

  return (
    <div className="flex gap-1">
      {colors.map(c => (
        <div
          key={c}
          className={`${dim} rounded-full flex items-center justify-center border border-black/30`}
          style={{ backgroundColor: COLOR_CONFIG[c].bg }}
          title={COLOR_CONFIG[c].label}
        >
          <span>{COLOR_CONFIG[c].symbol}</span>
        </div>
      ))}
    </div>
  )
}
