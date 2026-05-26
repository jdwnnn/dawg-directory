import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Mail, Phone, MapPin, ChevronRight } from 'lucide-react'
import type { Staff } from '../../types'
import { cn, truncate, formatPhone } from '../../lib/utils'
import { cardHoverVariants, itemVariants } from '../../animations/variants'
import Avatar from '../ui/Avatar'
import Badge from '../ui/Badge'

interface StaffCardProps {
  staff: Staff
  variant?: 'default' | 'compact' | 'featured'
  className?: string
}

export default function StaffCard({ staff, variant = 'default', className }: StaffCardProps) {
  if (variant === 'compact') {
    return <StaffCardCompact staff={staff} className={className} />
  }

  if (variant === 'featured') {
    return <StaffCardFeatured staff={staff} className={className} />
  }

  return (
    <motion.div
      variants={itemVariants}
      whileHover="hover"
      initial="rest"
      animate="rest"
    >
      <motion.div variants={cardHoverVariants}>
        <Link
          to={`/staff/${staff.id}`}
          className={cn('card card-hover block p-5 group', className)}
        >
          <div className="flex items-start gap-3 mb-3">
            <Avatar name={staff.full_name} imageUrl={staff.image_url} size="md" />
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-cream-100 text-sm leading-snug group-hover:text-cream-50 transition-colors truncate">
                {staff.full_name}
              </h3>
              <p className="text-xs text-cream-500/70 mt-0.5 truncate">{staff.title}</p>
              {staff.department && (
                <p className="text-xs text-navy-400/80 mt-0.5 truncate">
                  {staff.department.short_name ?? staff.department.name}
                </p>
              )}
            </div>
            <ChevronRight className="w-4 h-4 text-cream-500/30 group-hover:text-cream-400/60 transition-all group-hover:translate-x-0.5 flex-shrink-0 mt-0.5" />
          </div>

          {staff.bio && (
            <p className="text-xs text-cream-400/60 leading-relaxed mb-3 line-clamp-2">
              {staff.bio}
            </p>
          )}

          <div className="space-y-1.5 mb-3">
            {staff.email && (
              <div className="flex items-center gap-2 text-xs text-cream-500/60">
                <Mail className="w-3 h-3 flex-shrink-0" />
                <span className="truncate hover:text-cream-300 transition-colors">{staff.email}</span>
              </div>
            )}
            {staff.office_location && (
              <div className="flex items-center gap-2 text-xs text-cream-500/60">
                <MapPin className="w-3 h-3 flex-shrink-0" />
                <span className="truncate">{staff.office_location}</span>
              </div>
            )}
          </div>

          {staff.tags && staff.tags.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {staff.tags.slice(0, 3).map(tag => (
                <Badge key={tag.id} variant="navy" size="sm">
                  {tag.name}
                </Badge>
              ))}
              {staff.tags.length > 3 && (
                <Badge variant="default" size="sm">+{staff.tags.length - 3}</Badge>
              )}
            </div>
          )}
        </Link>
      </motion.div>
    </motion.div>
  )
}

function StaffCardCompact({ staff, className }: { staff: Staff; className?: string }) {
  return (
    <Link
      to={`/staff/${staff.id}`}
      className={cn(
        'flex items-center gap-3 p-3 rounded-xl',
        'hover:bg-white/5 transition-colors group',
        className
      )}
    >
      <Avatar name={staff.full_name} imageUrl={staff.image_url} size="sm" />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-cream-200 group-hover:text-cream-100 transition-colors truncate">
          {staff.full_name}
        </p>
        <p className="text-xs text-cream-500/60 truncate">{staff.title}</p>
      </div>
      <ChevronRight className="w-3.5 h-3.5 text-cream-500/30 group-hover:text-cream-400/60 flex-shrink-0 transition-all group-hover:translate-x-0.5" />
    </Link>
  )
}

function StaffCardFeatured({ staff, className }: { staff: Staff; className?: string }) {
  return (
    <Link
      to={`/staff/${staff.id}`}
      className={cn(
        'card card-hover block p-6 group relative overflow-hidden',
        className
      )}
    >
      {/* Subtle gradient background */}
      <div className="absolute inset-0 bg-gradient-to-br from-navy-900/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-2xl" />

      <div className="relative">
        <div className="flex items-start gap-4 mb-4">
          <Avatar name={staff.full_name} imageUrl={staff.image_url} size="lg" />
          <div className="flex-1 min-w-0 pt-1">
            <h3 className="font-semibold text-cream-100 leading-snug group-hover:text-cream-50 transition-colors">
              {staff.full_name}
            </h3>
            <p className="text-sm text-cream-500/70 mt-0.5">{staff.title}</p>
            {staff.department && (
              <p className="text-xs text-navy-400/80 mt-1">
                {staff.department.name}
              </p>
            )}
          </div>
        </div>

        {staff.bio && (
          <p className="text-sm text-cream-400/60 leading-relaxed mb-4 line-clamp-2">
            {truncate(staff.bio, 120)}
          </p>
        )}

        <div className="space-y-2 mb-4">
          {staff.email && (
            <div className="flex items-center gap-2 text-xs text-cream-500/60">
              <Mail className="w-3.5 h-3.5 flex-shrink-0 text-navy-400/60" />
              <span className="truncate">{staff.email}</span>
            </div>
          )}
          {staff.phone && (
            <div className="flex items-center gap-2 text-xs text-cream-500/60">
              <Phone className="w-3.5 h-3.5 flex-shrink-0 text-navy-400/60" />
              <span>{formatPhone(staff.phone)}</span>
            </div>
          )}
          {staff.office_location && (
            <div className="flex items-center gap-2 text-xs text-cream-500/60">
              <MapPin className="w-3.5 h-3.5 flex-shrink-0 text-navy-400/60" />
              <span className="truncate">{staff.office_location}</span>
            </div>
          )}
        </div>

        {staff.tags && staff.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {staff.tags.slice(0, 4).map(tag => (
              <Badge key={tag.id} variant="navy" size="sm">
                {tag.name}
              </Badge>
            ))}
          </div>
        )}
      </div>
    </Link>
  )
}
