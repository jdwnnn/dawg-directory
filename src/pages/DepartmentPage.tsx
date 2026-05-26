import { useParams, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import {
  ArrowLeft, MapPin, Phone, Mail, Globe, ExternalLink, Users,
} from 'lucide-react'
import { getDepartmentBySlug } from '../services/departments'
import { getStaffByDepartmentAsync } from '../services/staff'
import DepartmentIcon from '../components/ui/DepartmentIcon'
import StaffCard from '../components/staff/StaffCard'
import Skeleton from '../components/ui/Skeleton'
import SourceVerification from '../components/ui/SourceVerification'
import { containerVariants, itemVariants, fadeInUp } from '../animations/variants'

export default function DepartmentPage() {
  const { slug } = useParams<{ slug: string }>()

  const { data: department, isLoading } = useQuery({
    queryKey: ['departments', slug],
    queryFn: () => getDepartmentBySlug(slug!),
    enabled: !!slug,
  })

  const { data: staff = [] } = useQuery({
    queryKey: ['staff', 'department', department?.id],
    queryFn: () => getStaffByDepartmentAsync(department!.id),
    enabled: !!department?.id,
  })

  if (isLoading) return <DepartmentPageSkeleton />

  if (!department) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-semibold text-cream-100 mb-2">Department not found</h1>
        <Link to="/departments" className="btn-primary mt-4">← All Departments</Link>
      </div>
    )
  }

  return (
    <div className="min-h-screen">
      {/* ── Header ─────────────────────────────────────────────────── */}
      <div
        className="border-b border-white/6 py-10 px-4 sm:px-6 relative overflow-hidden"
        style={{
          background: department.color
            ? `linear-gradient(135deg, ${department.color}20 0%, transparent 60%), #111113`
            : '#111113',
        }}
      >
        <div className="max-w-5xl mx-auto relative z-10">
          <Link
            to="/departments"
            className="inline-flex items-center gap-1.5 text-sm text-cream-500/60 hover:text-cream-300 transition-colors mb-6"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            All Departments
          </Link>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="flex flex-col sm:flex-row sm:items-start gap-5"
          >
            <motion.div variants={itemVariants}>
              <DepartmentIcon icon={department.icon} color={department.color} size="lg" />
            </motion.div>

            <div className="flex-1">
              <motion.div variants={itemVariants}>
                <h1 className="font-display text-3xl sm:text-4xl font-medium text-cream-100 mb-2">
                  {department.name}
                </h1>
                <p className="text-cream-400/70 text-base leading-relaxed max-w-2xl">
                  {department.description}
                </p>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* ── Content ────────────────────────────────────────────────── */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left — Overview & Staff */}
          <div className="lg:col-span-2 space-y-10">
            {/* Overview */}
            {department.overview && (
              <motion.section variants={fadeInUp} initial="hidden" animate="visible">
                <h2 className="font-semibold text-cream-200 mb-3">About</h2>
                <p className="text-cream-400/70 leading-relaxed">{department.overview}</p>
              </motion.section>
            )}

            {/* Staff */}
            {staff.length > 0 && (
              <motion.section
                variants={fadeInUp}
                initial="hidden"
                animate="visible"
                transition={{ delay: 0.1 }}
              >
                <div className="flex items-center gap-2 mb-5">
                  <Users className="w-4 h-4 text-cream-500/50" />
                  <h2 className="font-semibold text-cream-200">
                    Staff ({staff.length})
                  </h2>
                </div>
                <motion.div
                  variants={containerVariants}
                  initial="hidden"
                  animate="visible"
                  className="grid grid-cols-1 sm:grid-cols-2 gap-4"
                >
                  {staff.map(s => (
                    <motion.div key={s.id} variants={itemVariants}>
                      <StaffCard staff={s} variant="featured" />
                    </motion.div>
                  ))}
                </motion.div>
              </motion.section>
            )}
          </div>

          {/* Right — Contact info */}
          <div className="space-y-4">
            <motion.div
              variants={fadeInUp}
              initial="hidden"
              animate="visible"
              className="card p-5 space-y-4"
            >
              <h2 className="font-semibold text-cream-200 text-sm">Contact</h2>

              <div className="space-y-3">
                {department.location && (
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-navy-800/50 border border-white/6 flex items-center justify-center flex-shrink-0">
                      <MapPin className="w-3.5 h-3.5 text-navy-400" />
                    </div>
                    <div>
                      <p className="text-2xs text-cream-500/50 mb-0.5">Location</p>
                      <p className="text-sm text-cream-300">{department.location}</p>
                    </div>
                  </div>
                )}
                {department.phone && (
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-navy-800/50 border border-white/6 flex items-center justify-center flex-shrink-0">
                      <Phone className="w-3.5 h-3.5 text-navy-400" />
                    </div>
                    <div>
                      <p className="text-2xs text-cream-500/50 mb-0.5">Phone</p>
                      <a href={`tel:${department.phone}`} className="text-sm text-cream-300 hover:text-cream-100 transition-colors">
                        {department.phone}
                      </a>
                    </div>
                  </div>
                )}
                {department.email && (
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-navy-800/50 border border-white/6 flex items-center justify-center flex-shrink-0">
                      <Mail className="w-3.5 h-3.5 text-navy-400" />
                    </div>
                    <div>
                      <p className="text-2xs text-cream-500/50 mb-0.5">Email</p>
                      <a href={`mailto:${department.email}`} className="text-sm text-cream-300 hover:text-cream-100 transition-colors break-all">
                        {department.email}
                      </a>
                    </div>
                  </div>
                )}
                {department.website_url && (
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-navy-800/50 border border-white/6 flex items-center justify-center flex-shrink-0">
                      <Globe className="w-3.5 h-3.5 text-navy-400" />
                    </div>
                    <div>
                      <p className="text-2xs text-cream-500/50 mb-0.5">Website</p>
                      <a
                        href={department.website_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm text-cream-300 hover:text-cream-100 transition-colors inline-flex items-center gap-1"
                      >
                        Official page
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>
                )}
              </div>

              {department.email && (
                <a href={`mailto:${department.email}`} className="btn-primary w-full justify-center">
                  <Mail className="w-4 h-4" />
                  Email department
                </a>
              )}
            </motion.div>

            <motion.div
              variants={fadeInUp}
              initial="hidden"
              animate="visible"
              transition={{ delay: 0.1 }}
            >
              <SourceVerification source={department} />
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  )
}

function DepartmentPageSkeleton() {
  return (
    <div className="min-h-screen">
      <div className="border-b border-white/6 bg-obsidian-800/20 py-10 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto space-y-4">
          <Skeleton className="w-24 h-4" />
          <div className="flex gap-5">
            <Skeleton className="w-14 h-14 rounded-2xl flex-shrink-0" />
            <div className="flex-1 space-y-3">
              <Skeleton className="w-72 h-8" />
              <Skeleton className="w-96 h-5" />
            </div>
          </div>
        </div>
      </div>
      <div className="max-w-5xl mx-auto px-4 py-10 grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-3">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="w-full h-4" />)}
        </div>
        <Skeleton className="h-48 rounded-2xl" />
      </div>
    </div>
  )
}
