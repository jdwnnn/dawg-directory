import { useParams, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import {
  Mail, Phone, MapPin, Clock, ArrowLeft, Building2,
  ExternalLink, Share2, ChevronRight,
} from 'lucide-react'
import { getStaffById } from '../services/staff'
import { getStaffByDepartmentAsync } from '../services/staff'
import Avatar from '../components/ui/Avatar'
import Badge from '../components/ui/Badge'
import Skeleton from '../components/ui/Skeleton'
import StaffCard from '../components/staff/StaffCard'
import SourceVerification from '../components/ui/SourceVerification'
import { containerVariants, itemVariants, fadeInUp } from '../animations/variants'
import { formatPhone } from '../lib/utils'

export default function StaffProfile() {
  const { id } = useParams<{ id: string }>()

  const { data: staff, isLoading, error } = useQuery({
    queryKey: ['staff', id],
    queryFn: () => getStaffById(id!),
    enabled: !!id,
  })

  const { data: colleagues = [] } = useQuery({
    queryKey: ['staff', 'department', staff?.department_id],
    queryFn: () => getStaffByDepartmentAsync(staff!.department_id),
    enabled: !!staff?.department_id,
  })

  const relatedStaff = colleagues.filter(s => s.id !== id).slice(0, 3)

  if (isLoading) return <StaffProfileSkeleton />

  if (error || !staff) {
    return (
      <motion.div variants={fadeInUp} initial="hidden" animate="visible" className="max-w-2xl mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-semibold text-cream-100 mb-2">Staff member not found</h1>
        <p className="text-cream-400/60 mb-6">This profile may have been removed or the ID is incorrect.</p>
        <Link to="/staff" className="btn-primary">← Back to Staff</Link>
      </motion.div>
    )
  }

  return (
    <div className="min-h-screen">
      {/* ── Header ─────────────────────────────────────────────────── */}
      <div className="border-b border-white/6 bg-obsidian-800/20 py-6 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto">
          <Link
            to="/staff"
            className="inline-flex items-center gap-1.5 text-sm text-cream-500/60 hover:text-cream-300 transition-colors mb-6"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            All Staff
          </Link>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="flex flex-col sm:flex-row sm:items-start gap-6"
          >
            <motion.div variants={itemVariants}>
              <Avatar name={staff.full_name} imageUrl={staff.image_url} size="xl" />
            </motion.div>

            <div className="flex-1 min-w-0">
              <motion.div variants={itemVariants}>
                {staff.department && (
                  <Link
                    to={`/departments/${staff.department.slug}`}
                    className="inline-flex items-center gap-1.5 text-xs text-navy-400/80 hover:text-navy-300 transition-colors mb-2"
                  >
                    <Building2 className="w-3 h-3" />
                    {staff.department.name}
                    <ChevronRight className="w-3 h-3" />
                  </Link>
                )}
                <h1 className="font-display text-3xl sm:text-4xl font-medium text-cream-100 mb-1">
                  {staff.full_name}
                </h1>
                <p className="text-lg text-cream-400/70">{staff.title}</p>
              </motion.div>

              <motion.div variants={itemVariants} className="flex flex-wrap gap-2 mt-4">
                {staff.tags?.map(tag => (
                  <Badge key={tag.id} variant="navy">{tag.name}</Badge>
                ))}
              </motion.div>
            </div>

            <motion.div variants={itemVariants} className="flex gap-2 flex-shrink-0">
              <button
                onClick={() => navigator.share?.({ title: staff.full_name, url: window.location.href })}
                className="btn-ghost p-2.5"
                aria-label="Share profile"
              >
                <Share2 className="w-4 h-4" />
              </button>
            </motion.div>
          </motion.div>
        </div>
      </div>

      {/* ── Content ────────────────────────────────────────────────── */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left — Bio & Info */}
          <div className="lg:col-span-2 space-y-8">
            {/* About */}
            {staff.bio && (
              <motion.section
                variants={fadeInUp}
                initial="hidden"
                animate="visible"
              >
                <h2 className="font-semibold text-cream-200 mb-3">About</h2>
                <p className="text-cream-400/70 leading-relaxed">{staff.bio}</p>
              </motion.section>
            )}

            {/* Responsibilities */}
            {staff.tags && staff.tags.length > 0 && (
              <motion.section
                variants={fadeInUp}
                initial="hidden"
                animate="visible"
                transition={{ delay: 0.1 }}
              >
                <h2 className="font-semibold text-cream-200 mb-3">Handles</h2>
                <div className="flex flex-wrap gap-2">
                  {staff.tags.map(tag => (
                    <Link
                      key={tag.id}
                      to={`/search?q=${encodeURIComponent(tag.name)}`}
                      className="tag-pill"
                    >
                      {tag.name}
                    </Link>
                  ))}
                </div>
              </motion.section>
            )}

            {/* Related colleagues */}
            {relatedStaff.length > 0 && (
              <motion.section
                variants={fadeInUp}
                initial="hidden"
                animate="visible"
                transition={{ delay: 0.2 }}
              >
                <h2 className="font-semibold text-cream-200 mb-4">
                  Others in {staff.department?.short_name ?? staff.department?.name ?? 'this department'}
                </h2>
                <div className="space-y-0.5 card overflow-hidden divide-y divide-white/4">
                  {relatedStaff.map(colleague => (
                    <StaffCard key={colleague.id} staff={colleague} variant="compact" />
                  ))}
                </div>
              </motion.section>
            )}
          </div>

          {/* Right — Contact card */}
          <div className="space-y-4">
            <motion.div
              variants={fadeInUp}
              initial="hidden"
              animate="visible"
              transition={{ delay: 0.05 }}
              className="card p-5 space-y-4"
            >
              <h2 className="font-semibold text-cream-200 text-sm">Contact Information</h2>

              <div className="space-y-3">
                {staff.email && (
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-navy-800/50 border border-white/6 flex items-center justify-center flex-shrink-0">
                      <Mail className="w-3.5 h-3.5 text-navy-400" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-2xs text-cream-500/50 mb-0.5">Email</p>
                      <a
                        href={`mailto:${staff.email}`}
                        className="text-sm text-cream-300 hover:text-cream-100 transition-colors break-all"
                      >
                        {staff.email}
                      </a>
                    </div>
                  </div>
                )}

                {staff.phone && (
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-navy-800/50 border border-white/6 flex items-center justify-center flex-shrink-0">
                      <Phone className="w-3.5 h-3.5 text-navy-400" />
                    </div>
                    <div>
                      <p className="text-2xs text-cream-500/50 mb-0.5">Phone</p>
                      <a
                        href={`tel:${staff.phone}`}
                        className="text-sm text-cream-300 hover:text-cream-100 transition-colors"
                      >
                        {formatPhone(staff.phone)}
                      </a>
                    </div>
                  </div>
                )}

                {staff.office_location && (
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-navy-800/50 border border-white/6 flex items-center justify-center flex-shrink-0">
                      <MapPin className="w-3.5 h-3.5 text-navy-400" />
                    </div>
                    <div>
                      <p className="text-2xs text-cream-500/50 mb-0.5">Office</p>
                      <p className="text-sm text-cream-300">{staff.office_location}</p>
                    </div>
                  </div>
                )}

                {staff.office_hours && (
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-navy-800/50 border border-white/6 flex items-center justify-center flex-shrink-0">
                      <Clock className="w-3.5 h-3.5 text-navy-400" />
                    </div>
                    <div>
                      <p className="text-2xs text-cream-500/50 mb-0.5">Office Hours</p>
                      <p className="text-sm text-cream-300 leading-relaxed">{staff.office_hours}</p>
                    </div>
                  </div>
                )}
              </div>

              {staff.email && (
                <a
                  href={`mailto:${staff.email}`}
                  className="btn-primary w-full justify-center"
                >
                  <Mail className="w-4 h-4" />
                  Send email
                </a>
              )}
            </motion.div>

            {/* Department link */}
            {staff.department && (
              <motion.div
                variants={fadeInUp}
                initial="hidden"
                animate="visible"
                transition={{ delay: 0.15 }}
              >
                <Link
                  to={`/departments/${staff.department.slug}`}
                  className="card card-hover flex items-center gap-3 p-4 group"
                >
                  <Building2 className="w-4 h-4 text-cream-500/50 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-cream-500/50 mb-0.5">Department</p>
                    <p className="text-sm font-medium text-cream-200 group-hover:text-cream-100 transition-colors truncate">
                      {staff.department.name}
                    </p>
                    <p className="text-xs text-cream-500/50 truncate">{staff.department.location}</p>
                  </div>
                  <ExternalLink className="w-3.5 h-3.5 text-cream-500/30 group-hover:text-cream-400/60 flex-shrink-0 transition-colors" />
                </Link>
              </motion.div>
            )}

            <motion.div
              variants={fadeInUp}
              initial="hidden"
              animate="visible"
              transition={{ delay: 0.2 }}
            >
              <SourceVerification source={staff} />
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  )
}

function StaffProfileSkeleton() {
  return (
    <div className="min-h-screen">
      <div className="border-b border-white/6 bg-obsidian-800/20 py-6 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto">
          <Skeleton className="w-24 h-4 mb-6" />
          <div className="flex gap-6">
            <Skeleton variant="circle" className="w-20 h-20 flex-shrink-0" />
            <div className="flex-1 space-y-3">
              <Skeleton className="w-64 h-8" />
              <Skeleton className="w-48 h-5" />
              <div className="flex gap-2">
                <Skeleton className="w-20 h-6 rounded-full" />
                <Skeleton className="w-24 h-6 rounded-full" />
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="max-w-5xl mx-auto px-4 py-10 grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          <Skeleton className="w-full h-4" />
          <Skeleton className="w-5/6 h-4" />
          <Skeleton className="w-4/6 h-4" />
        </div>
        <div>
          <Skeleton className="w-full h-48 rounded-2xl" />
        </div>
      </div>
    </div>
  )
}
