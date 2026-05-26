import { motion } from 'framer-motion'
import { BarChart2, TrendingUp, Search, Users, Building2 } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { getAllStaff } from '../../services/staff'
import { getAllDepartments } from '../../services/departments'
import { POPULAR_SEARCHES } from '../../services/search'
import { containerVariants, itemVariants } from '../../animations/variants'

export default function AdminAnalytics() {
  const { data: staff = [] } = useQuery({ queryKey: ['staff', 'all'], queryFn: getAllStaff })
  const { data: departments = [] } = useQuery({ queryKey: ['departments', 'all'], queryFn: getAllDepartments })

  const deptBreakdown = departments.map(d => ({
    name: d.short_name ?? d.name,
    count: staff.filter(s => s.department_id === d.id).length,
  })).sort((a, b) => b.count - a.count)

  const maxCount = Math.max(...deptBreakdown.map(d => d.count), 1)

  return (
    <div className="p-8">
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <h1 className="text-2xl font-semibold text-cream-100">Analytics</h1>
        <p className="text-sm text-cream-500/60 mt-0.5">Directory usage and content overview</p>
      </motion.div>

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10"
      >
        {[
          { label: 'Total Staff', value: staff.length, icon: Users },
          { label: 'Departments', value: departments.length, icon: Building2 },
          { label: 'Featured Staff', value: staff.filter(s => s.is_featured).length, icon: TrendingUp },
          { label: 'Popular Queries', value: POPULAR_SEARCHES.length, icon: Search },
        ].map(stat => (
          <motion.div key={stat.label} variants={itemVariants} className="card p-5">
            <stat.icon className="w-5 h-5 text-navy-400 mb-3" />
            <p className="text-2xl font-semibold text-cream-100">{stat.value}</p>
            <p className="text-xs text-cream-500/50 mt-0.5">{stat.label}</p>
          </motion.div>
        ))}
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Staff by department */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="card p-6"
        >
          <div className="flex items-center gap-2 mb-5">
            <BarChart2 className="w-4 h-4 text-cream-500/50" />
            <h2 className="font-semibold text-cream-200 text-sm">Staff by Department</h2>
          </div>
          <div className="space-y-3">
            {deptBreakdown.map(d => (
              <div key={d.name} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-cream-300 truncate">{d.name}</span>
                  <span className="text-cream-500/50 ml-2 flex-shrink-0">{d.count}</span>
                </div>
                <div className="h-1.5 bg-obsidian-700/60 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${(d.count / maxCount) * 100}%` }}
                    transition={{ duration: 0.6, delay: 0.2, ease: [0.25, 0.46, 0.45, 0.94] }}
                    className="h-full bg-gradient-to-r from-navy-600 to-navy-500 rounded-full"
                  />
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Popular searches */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="card p-6"
        >
          <div className="flex items-center gap-2 mb-5">
            <Search className="w-4 h-4 text-cream-500/50" />
            <h2 className="font-semibold text-cream-200 text-sm">Popular Search Terms</h2>
          </div>
          <div className="space-y-2">
            {POPULAR_SEARCHES.slice(0, 10).map((term, i) => (
              <div key={term} className="flex items-center gap-3 py-1.5">
                <span className="text-xs text-cream-500/30 w-5 text-right">{i + 1}</span>
                <span className="text-sm text-cream-300">{term}</span>
                <div className="flex-1 border-b border-white/4" />
              </div>
            ))}
          </div>
          <p className="text-xs text-cream-500/40 mt-4">
            Connect Supabase to track real search logs.
          </p>
        </motion.div>
      </div>
    </div>
  )
}
