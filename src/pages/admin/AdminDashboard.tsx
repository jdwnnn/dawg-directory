import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Users, Building2, Tag, TrendingUp, ArrowRight, Search } from 'lucide-react'
import { getAllStaff } from '../../services/staff'
import { getAllDepartments } from '../../services/departments'
import { containerVariants, itemVariants } from '../../animations/variants'

export default function AdminDashboard() {
  const { data: staff = [] } = useQuery({ queryKey: ['staff', 'all'], queryFn: getAllStaff })
  const { data: departments = [] } = useQuery({ queryKey: ['departments', 'all'], queryFn: getAllDepartments })

  const stats = [
    { label: 'Total Staff', value: staff.length, icon: Users, href: '/admin/staff', color: 'navy' },
    { label: 'Departments', value: departments.length, icon: Building2, href: '/admin/departments', color: 'maroon' },
    { label: 'Featured Staff', value: staff.filter(s => s.is_featured).length, icon: TrendingUp, href: '/admin/staff', color: 'navy' },
    { label: 'Active Staff', value: staff.filter(s => s.is_active).length, icon: Tag, href: '/admin/staff', color: 'maroon' },
  ]

  return (
    <div className="p-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-2xl font-semibold text-cream-100 mb-1">Dashboard</h1>
        <p className="text-sm text-cream-500/60">
          Manage DawgDirectory content from here.
        </p>
      </motion.div>

      {/* Stats */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10"
      >
        {stats.map(stat => (
          <motion.div key={stat.label} variants={itemVariants}>
            <Link to={stat.href} className="card card-hover block p-5 group">
              <div className="flex items-start justify-between mb-3">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center border border-white/6
                  ${stat.color === 'navy' ? 'bg-navy-800/50' : 'bg-maroon-900/40'}`}>
                  <stat.icon className={`w-4 h-4 ${stat.color === 'navy' ? 'text-navy-400' : 'text-maroon-400'}`} />
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-cream-500/30 group-hover:text-cream-400/60 transition-all group-hover:translate-x-0.5" />
              </div>
              <p className="text-2xl font-semibold text-cream-100">{stat.value}</p>
              <p className="text-xs text-cream-500/50 mt-0.5">{stat.label}</p>
            </Link>
          </motion.div>
        ))}
      </motion.div>

      {/* Quick actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Staff */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="card p-5"
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-cream-200 text-sm">Staff Members</h2>
            <Link to="/admin/staff" className="btn-ghost text-xs py-1.5">
              Manage <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="space-y-0.5 divide-y divide-white/4">
            {staff.slice(0, 5).map(s => (
              <div key={s.id} className="flex items-center gap-3 py-2.5">
                <div className="w-7 h-7 rounded-full bg-gradient-to-br from-navy-700 to-navy-900 flex items-center justify-center text-xs font-semibold text-cream-200 ring-1 ring-white/8 flex-shrink-0">
                  {s.full_name.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-cream-200 truncate">{s.full_name}</p>
                  <p className="text-xs text-cream-500/50 truncate">{s.title}</p>
                </div>
                <div className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${s.is_active ? 'bg-green-500' : 'bg-cream-500/30'}`} />
              </div>
            ))}
          </div>
        </motion.div>

        {/* Departments */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="card p-5"
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-cream-200 text-sm">Departments</h2>
            <Link to="/admin/departments" className="btn-ghost text-xs py-1.5">
              Manage <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="space-y-0.5 divide-y divide-white/4">
            {departments.slice(0, 5).map(d => (
              <div key={d.id} className="flex items-center gap-3 py-2.5">
                <div
                  className="w-7 h-7 rounded-lg border border-white/6 flex-shrink-0"
                  style={{ backgroundColor: d.color ? `${d.color}40` : '#1A274440' }}
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-cream-200 truncate">{d.name}</p>
                  <p className="text-xs text-cream-500/50 truncate">{d.location}</p>
                </div>
                {d.is_featured && (
                  <span className="text-2xs text-maroon-400 bg-maroon-900/30 border border-maroon-800/30 px-1.5 py-0.5 rounded-full">
                    Featured
                  </span>
                )}
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Quick links */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="mt-6"
      >
        <h2 className="font-semibold text-cream-200 text-sm mb-3">Quick Actions</h2>
        <div className="flex flex-wrap gap-2">
          <Link to="/admin/staff?action=new" className="btn-primary text-sm">
            + Add Staff Member
          </Link>
          <Link to="/admin/departments?action=new" className="btn-secondary text-sm">
            + Add Department
          </Link>
          <Link to="/" target="_blank" className="btn-ghost text-sm">
            <Search className="w-4 h-4" />
            View Site
          </Link>
        </div>
      </motion.div>
    </div>
  )
}
