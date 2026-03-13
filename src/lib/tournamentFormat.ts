import type { MtgFormat } from '../types/tournament'

export const MTG_FORMAT_OPTIONS: Array<{ value: MtgFormat; label: string }> = [
  { value: 'standard', label: 'Standard' },
  { value: 'pioneer', label: 'Pioneer' },
  { value: 'modern', label: 'Modern' },
  { value: 'legacy', label: 'Legacy' },
  { value: 'pauper', label: 'Pauper' },
  { value: 'commander', label: 'Commander' },
  { value: 'limited', label: 'Limited' },
]

const MTG_FORMAT_LABELS: Record<MtgFormat, string> = MTG_FORMAT_OPTIONS.reduce(
  (acc, option) => ({ ...acc, [option.value]: option.label }),
  {} as Record<MtgFormat, string>
)

export function toMtgFormat(value: unknown): MtgFormat {
  if (typeof value === 'string' && MTG_FORMAT_OPTIONS.some(option => option.value === value)) {
    return value as MtgFormat
  }
  return 'pioneer'
}

export function formatMtgFormat(value: MtgFormat): string {
  return MTG_FORMAT_LABELS[value]
}
