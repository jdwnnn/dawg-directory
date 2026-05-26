import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { Users, Search } from 'lucide-react'
import { getAllStaff } from '../services/staff'
import { getAllDepartments } from '../services/departments'
import StaffCard from '../components/staff/StaffCard'
import { StaffCardSkeleton } from '../components/ui/Skeleton'
import { containerVariants, fadeInUp } from '../animations/variants'

export default function StaffDirectory() {
  const [filter, setFilter] = useState('')
  const [deptFilter, setDeptFilter] = useState('all')

  const { data: staff = [], isLoading } = useQuery({
    queryKey: ['staff', 'all'],
    queryFn: getAllStaff,
  })

  const { data: departments = [] } = useQuery({
    queryKey: ['departments', 'all'],
    queryFn: getAllDepartments,
  })

  const filtered = staff.filter(s => {
    const matchesSearch =
      !filter ||
      s.full_name.toLowerCase().includes(filter.toLowerCase()) ||
      s.title.toLowerCase().includes(filter.toLowerCase())
    const matchesDept = deptFilter === 'all' || s.department_id === deptFilter
    return matchesSearch && matchesDept
  })

  return (
    <div className="min-h-screen">
      {/* Header */}
      <div className="border-b border-white/6 bg-obsidian-800/20 py-10 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <motion.div variants={fadeInUp} initial="hidden" animate="visible">
            <p className="section-label mb-3">Directory</p>
            <h1 className="font-display text-4xl sm:text-5xl font-light text-cream-100 mb-3">
              Staff Directory
            </h1>
            <p className="text-cream-400/60">
              {staff.length} staff members across {departments.length} departments
            </p>
          </motion.div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Filters */}
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="flex flex-col sm:flex-row gap-3 mb-8"
        >
          {/* Text search */}
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-cream-500/40" />
            <input
              type="text"
              value={filter}
              onChange={e => setFilter(e.target.value)}
              placeholder="Filter by name or title…"
              className="input-base pl-9"
            />
          </div>

          {/* Department filter */}
          <select
            value={deptFilter}
            onChange={e => setDeptFilter(e.target.value)}
            className="input-base w-auto min-w-[180px]"
          >
            <option value="all">All Departments</option>
            {departments.map(d => (
              <option key={d.id} value={d.id}>{d.short_name ?? d.name}</option>
            ))}
          </select>
        </motion.div>

        {/* Results count */}
        {(filter || deptFilter !== 'all') && (
          <p className="text-sm text-cream-500/50 mb-4">
            Showing {filtered.length} of {staff.length} staff members
          </p>
        )}

        {/* Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, i) => <StaffCardSkeleton key={i} />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16">
            <Users className="w-10 h-10 text-cream-500/30 mx-auto mb-3" />
            <p className="text-cream-400/60">No staff members match your filters.</p>
            <button onClick={() => { setFilter(''); setDeptFilter('all') }} className="btn-ghost mt-3 text-sm">
              Clear filters
            </button>
          </div>
        ) : (
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4"
          >
            {filtered.map(s => (
              <StaffCard key={s.id} staff={s} />
            ))}
          </motion.div>
        )}
      </div>
    </div>
  )
}
