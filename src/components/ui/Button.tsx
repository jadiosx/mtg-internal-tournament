import { type ButtonHTMLAttributes } from 'react'
import { cn } from '../../lib/utils'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'gold' | 'ghost' | 'danger'
  size?: 'sm' | 'md' | 'lg'
}

export default function Button({ variant = 'gold', size = 'md', className, children, ...props }: ButtonProps) {
  const variants = {
    gold: 'bg-gold text-black hover:bg-gold-light border border-gold',
    ghost: 'bg-transparent text-white border border-mtg-border hover:border-gold hover:text-gold',
    danger: 'bg-transparent text-red-400 border border-red-800 hover:bg-red-900/20',
  }
  const sizes = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-5 py-2.5 text-sm',
    lg: 'px-8 py-3.5 text-base',
  }

  return (
    <button
      className={cn(
        'font-cinzel font-bold uppercase tracking-widest rounded transition-all duration-200',
        'disabled:opacity-40 disabled:cursor-not-allowed',
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {children}
    </button>
  )
}
