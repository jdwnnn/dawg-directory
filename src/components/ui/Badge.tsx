import { cn } from '../../lib/utils'

interface BadgeProps {
  children: React.ReactNode
  variant?: 'default' | 'maroon' | 'navy' | 'success' | 'warning'
  size?: 'sm' | 'md'
  className?: string
  onClick?: () => void
}

const VARIANTS = {
  default: 'bg-obsidian-600/60 text-cream-400 border-white/8',
  maroon: 'bg-maroon-900/40 text-maroon-400 border-maroon-800/40',
  navy: 'bg-navy-800/60 text-navy-400 border-navy-700/40',
  success: 'bg-green-900/30 text-green-400 border-green-800/30',
  warning: 'bg-amber-900/30 text-amber-400 border-amber-800/30',
}

const SIZES = {
  sm: 'px-2 py-0.5 text-2xs',
  md: 'px-2.5 py-1 text-xs',
}

export default function Badge({
  children,
  variant = 'default',
  size = 'sm',
  className,
  onClick,
}: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full font-medium border',
        VARIANTS[variant],
        SIZES[size],
        onClick && 'cursor-pointer hover:opacity-80 transition-opacity',
        className
      )}
      onClick={onClick}
    >
      {children}
    </span>
  )
}
