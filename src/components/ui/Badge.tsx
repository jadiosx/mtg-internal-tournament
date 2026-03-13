import { cn } from '../../lib/utils'

interface BadgeProps {
  label: string
  variant?: 'gold' | 'live' | 'pending' | 'complete' | 'gray'
  pulse?: boolean
  className?: string
}

export default function Badge({ label, variant = 'gray', pulse, className }: BadgeProps) {
  const variants = {
    gold: 'bg-gold/20 text-gold border-gold/50',
    live: 'bg-green-900/40 text-green-400 border-green-700',
    pending: 'bg-gray-800 text-gray-400 border-gray-600',
    complete: 'bg-blue-900/30 text-blue-300 border-blue-700',
    gray: 'bg-gray-800 text-gray-400 border-gray-600',
  }

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 font-cinzel text-xs uppercase tracking-widest px-2 py-0.5 rounded border',
        variants[variant],
        className
      )}
    >
      {pulse && (
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
          <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500" />
        </span>
      )}
      {label}
    </span>
  )
}
