import { cn, initials } from '../../lib/utils'

interface AvatarProps {
  name: string
  imageUrl?: string | null
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  className?: string
}

const SIZES = {
  xs: 'w-6 h-6 text-2xs',
  sm: 'w-8 h-8 text-xs',
  md: 'w-10 h-10 text-sm',
  lg: 'w-14 h-14 text-base',
  xl: 'w-20 h-20 text-xl',
}

const COLORS = [
  'from-navy-700 to-navy-800',
  'from-maroon-800 to-maroon-900',
  'from-navy-600 to-navy-800',
  'from-maroon-700 to-navy-800',
  'from-navy-800 to-maroon-800',
]

function getColorIndex(name: string) {
  return name.charCodeAt(0) % COLORS.length
}

export default function Avatar({ name, imageUrl, size = 'md', className }: AvatarProps) {
  const colorClass = COLORS[getColorIndex(name)]

  if (imageUrl) {
    return (
      <img
        src={imageUrl}
        alt={name}
        className={cn(
          SIZES[size],
          'rounded-full object-cover ring-1 ring-white/10',
          className
        )}
      />
    )
  }

  return (
    <div
      className={cn(
        SIZES[size],
        `bg-gradient-to-br ${colorClass}`,
        'rounded-full flex items-center justify-center',
        'ring-1 ring-white/10 font-semibold text-cream-200 flex-shrink-0',
        className
      )}
    >
      {initials(name)}
    </div>
  )
}
