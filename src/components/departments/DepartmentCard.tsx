import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { MapPin, Phone, ChevronRight, Users } from 'lucide-react'
import type { Department } from '../../types'
import { cn } from '../../lib/utils'
import { cardHoverVariants, itemVariants } from '../../animations/variants'
import DepartmentIcon from '../ui/DepartmentIcon'

interface DepartmentCardProps {
  department: Department
  variant?: 'default' | 'compact' | 'featured'
  className?: string
}

export default function DepartmentCard({ department, variant = 'default', className }: DepartmentCardProps) {
  if (variant === 'compact') {
    return <DepartmentCardCompact department={department} className={className} />
  }

  if (variant === 'featured') {
    return <DepartmentCardFeatured department={department} className={className} />
  }

  return (
    <motion.div variants={itemVariants} whileHover="hover" initial="rest" animate="rest">
      <motion.div variants={cardHoverVariants}>
        <Link
          to={`/departments/${department.slug}`}
          className={cn('card card-hover block p-5 group', className)}
        >
          <div className="flex items-start gap-3 mb-3">
            <DepartmentIcon icon={department.icon} color={department.color} size="md" />
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-cream-100 text-sm leading-snug group-hover:text-cream-50 transition-colors line-clamp-2">
                {department.name}
              </h3>
            </div>
            <ChevronRight className="w-4 h-4 text-cream-500/30 group-hover:text-cream-400/60 transition-all group-hover:translate-x-0.5 flex-shrink-0 mt-0.5" />
          </div>

          <p className="text-xs text-cream-400/60 leading-relaxed mb-3 line-clamp-2">
            {department.description}
          </p>

          <div className="space-y-1.5">
            {department.location && (
              <div className="flex items-center gap-2 text-xs text-cream-500/60">
                <MapPin className="w-3 h-3 flex-shrink-0" />
                <span className="truncate">{department.location}</span>
              </div>
            )}
            {department.phone && (
              <div className="flex items-center gap-2 text-xs text-cream-500/60">
                <Phone className="w-3 h-3 flex-shrink-0" />
                <span>{department.phone}</span>
              </div>
            )}
          </div>
        </Link>
      </motion.div>
    </motion.div>
  )
}

function DepartmentCardCompact({ department, className }: { department: Department; className?: string }) {
  return (
    <Link
      to={`/departments/${department.slug}`}
      className={cn(
        'flex items-center gap-3 p-3 rounded-xl',
        'hover:bg-white/5 transition-colors group',
        className
      )}
    >
      <DepartmentIcon icon={department.icon} color={department.color} size="sm" />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-cream-200 group-hover:text-cream-100 transition-colors truncate">
          {department.short_name ?? department.name}
        </p>
        <p className="text-xs text-cream-500/60 truncate">{department.location}</p>
      </div>
      <ChevronRight className="w-3.5 h-3.5 text-cream-500/30 group-hover:text-cream-400/60 flex-shrink-0 transition-all group-hover:translate-x-0.5" />
    </Link>
  )
}

function DepartmentCardFeatured({ department, className }: { department: Department; className?: string }) {
  return (
    <Link
      to={`/departments/${department.slug}`}
      className={cn(
        'card card-hover block p-6 group relative overflow-hidden',
        className
      )}
    >
      <div
        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-2xl"
        style={{
          background: department.color
            ? `radial-gradient(ellipse at top left, ${department.color}15 0%, transparent 70%)`
            : undefined,
        }}
      />

      <div className="relative">
        <div className="flex items-start justify-between mb-4">
          <DepartmentIcon icon={department.icon} color={department.color} size="lg" />
          <ChevronRight className="w-4 h-4 text-cream-500/30 group-hover:text-cream-400/60 transition-all group-hover:translate-x-0.5 mt-1" />
        </div>

        <h3 className="font-semibold text-cream-100 mb-2 group-hover:text-cream-50 transition-colors leading-snug">
          {department.name}
        </h3>

        <p className="text-sm text-cream-400/60 leading-relaxed mb-4 line-clamp-2">
          {department.description}
        </p>

        <div className="space-y-2">
          {department.location && (
            <div className="flex items-center gap-2 text-xs text-cream-500/60">
              <MapPin className="w-3.5 h-3.5 flex-shrink-0" />
              <span className="truncate">{department.location}</span>
            </div>
          )}
          {department.phone && (
            <div className="flex items-center gap-2 text-xs text-cream-500/60">
              <Phone className="w-3.5 h-3.5 flex-shrink-0" />
              <span>{department.phone}</span>
            </div>
          )}
        </div>

        {department.staff && department.staff.length > 0 && (
          <div className="flex items-center gap-1.5 mt-4 pt-4 border-t border-white/6">
            <Users className="w-3.5 h-3.5 text-cream-500/40" />
            <span className="text-xs text-cream-500/50">
              {department.staff.length} staff member{department.staff.length !== 1 ? 's' : ''}
            </span>
          </div>
        )}
      </div>
    </Link>
  )
}
