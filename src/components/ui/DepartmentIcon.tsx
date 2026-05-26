import {
  DollarSign,
  ClipboardList,
  Home,
  Cpu,
  Car,
  GraduationCap,
  Monitor,
  Receipt,
  Briefcase,
  Heart,
  Building2,
  BookOpen,
  FlaskConical,
  Globe,
  HelpCircle,
} from 'lucide-react'
import { cn } from '../../lib/utils'

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  DollarSign,
  ClipboardList,
  Home,
  Cpu,
  Car,
  GraduationCap,
  Monitor,
  Receipt,
  Briefcase,
  Heart,
  Building2,
  BookOpen,
  FlaskConical,
  Globe,
}

interface DepartmentIconProps {
  icon?: string | null
  color?: string | null
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

const SIZES = {
  sm: { wrapper: 'w-8 h-8 rounded-lg', icon: 'w-4 h-4' },
  md: { wrapper: 'w-10 h-10 rounded-xl', icon: 'w-5 h-5' },
  lg: { wrapper: 'w-14 h-14 rounded-2xl', icon: 'w-7 h-7' },
}

export default function DepartmentIcon({ icon, color, size = 'md', className }: DepartmentIconProps) {
  const IconComponent = (icon && ICON_MAP[icon]) ? ICON_MAP[icon] : HelpCircle
  const { wrapper, icon: iconSize } = SIZES[size]

  return (
    <div
      className={cn(
        wrapper,
        'flex items-center justify-center flex-shrink-0',
        'border border-white/8',
        className
      )}
      style={{ backgroundColor: color ? `${color}40` : '#1A274480' }}
    >
      <IconComponent
        className={cn(iconSize)}
        style={{ color: color ? lightenColor(color, 50) : '#8BA4D4' }}
      />
    </div>
  )
}

function lightenColor(hex: string, amount: number): string {
  const num = parseInt(hex.replace('#', ''), 16)
  const r = Math.min(255, (num >> 16) + amount)
  const g = Math.min(255, ((num >> 8) & 0x00FF) + amount)
  const b = Math.min(255, (num & 0x0000FF) + amount)
  return `rgb(${r}, ${g}, ${b})`
}
