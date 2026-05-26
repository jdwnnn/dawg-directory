import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Users, Building2, Wrench, SlidersHorizontal } from 'lucide-react'
import { useSearchPage } from '../hooks/useSearch'
import SearchBar from '../components/search/SearchBar'
import StaffCard from '../components/staff/StaffCard'
import DepartmentCard from '../components/departments/DepartmentCard'
import { StaffCardSkeleton } from '../components/ui/Skeleton'
import { containerVariants, itemVariants, fadeInUp } from '../animations/variants'
import { cn } from '../lib/utils'
import type { Staff, Department, SearchResult, Service } from '../types'

type FilterType = 'all' | 'staff' | 'department' | 'service'

export default function SearchResults() {
  const [searchParams] = useSearchParams()
  const q = searchParams.get('q') ?? ''
  const [activeFilter, setActiveFilter] = useState<FilterType>('all')

  const { results, isLoading } = useSearchPage(q)

  const filtered: SearchResult[] =
    activeFilter === 'all' ? results : results.filter(r => r.type === activeFilter)

  const staffResults = results.filter(r => r.type === 'staff')
  const deptResults = results.filter(r => r.type === 'department')
  const serviceResults = results.filter(r => r.type === 'service')

  return (
    <div className="min-h-screen">
      {/* ── Search header ─────────────────────────────────────────── */}
      <div className="border-b border-white/6 bg-obsidian-800/30 py-8 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <p className="section-label mb-4">Search results</p>
            <SearchBar variant="page" />
          </motion.div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* ── Query summary ─────────────────────────────────────────── */}
        {q && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mb-6 flex items-center justify-between"
          >
            <div>
              <h1 className="text-xl font-semibold text-cream-100">
                {isLoading
                  ? 'Searching…'
                  : `${results.length} result${results.length !== 1 ? 's' : ''} for`}
                {!isLoading && (
                  <span className="text-cream-400/70 font-normal ml-2">"{q}"</span>
                )}
              </h1>
            </div>
          </motion.div>
        )}

        {/* ── Filter tabs ───────────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="flex items-center gap-2 mb-8 overflow-x-auto pb-1"
        >
          {(
            [
              { key: 'all', label: 'All', count: results.length },
              { key: 'staff', label: 'Staff', count: staffResults.length, icon: Users },
              { key: 'department', label: 'Departments', count: deptResults.length, icon: Building2 },
              { key: 'service', label: 'Services', count: serviceResults.length, icon: Wrench },
            ] as const
          ).map(tab => (
            <button
              key={tab.key}
              onClick={() => setActiveFilter(tab.key)}
              className={cn(
                'flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium transition-all whitespace-nowrap border',
                activeFilter === tab.key
                  ? 'bg-maroon-800/30 text-cream-100 border-maroon-700/30'
                  : 'text-cream-400/70 border-white/6 hover:text-cream-200 hover:bg-white/5 hover:border-white/10'
              )}
            >
              {'icon' in tab && tab.icon && <tab.icon className="w-3.5 h-3.5" />}
              {tab.label}
              {tab.count > 0 && (
                <span className={cn(
                  'text-2xs px-1.5 py-0.5 rounded-full',
                  activeFilter === tab.key
                    ? 'bg-maroon-700/40 text-maroon-300'
                    : 'bg-obsidian-600 text-cream-500/60'
                )}>
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </motion.div>

        {/* ── Results ───────────────────────────────────────────────── */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, i) => <StaffCardSkeleton key={i} />)}
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState query={q} />
        ) : (
          <div className="space-y-10">
            {/* Staff section */}
            {(activeFilter === 'all' || activeFilter === 'staff') && staffResults.length > 0 && (
              <section>
                {activeFilter === 'all' && (
                  <div className="flex items-center gap-2 mb-4">
                    <Users className="w-4 h-4 text-cream-500/50" />
                    <h2 className="text-sm font-semibold text-cream-300">
                      Staff Members
                    </h2>
                    <span className="text-xs text-cream-500/40">({staffResults.length})</span>
                  </div>
                )}
                <motion.div
                  variants={containerVariants}
                  initial="hidden"
                  animate="visible"
                  className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
                >
                  {staffResults.map(result => (
                    <motion.div key={result.item.id} variants={itemVariants}>
                      <StaffCard staff={result.item as Staff} variant="featured" />
                    </motion.div>
                  ))}
                </motion.div>
              </section>
            )}

            {/* Departments section */}
            {(activeFilter === 'all' || activeFilter === 'department') && deptResults.length > 0 && (
              <section>
                {activeFilter === 'all' && (
                  <div className="flex items-center gap-2 mb-4">
                    <Building2 className="w-4 h-4 text-cream-500/50" />
                    <h2 className="text-sm font-semibold text-cream-300">Departments</h2>
                    <span className="text-xs text-cream-500/40">({deptResults.length})</span>
                  </div>
                )}
                <motion.div
                  variants={containerVariants}
                  initial="hidden"
                  animate="visible"
                  className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
                >
                  {deptResults.map(result => (
                    <motion.div key={result.item.id} variants={itemVariants}>
                      <DepartmentCard department={result.item as Department} variant="featured" />
                    </motion.div>
                  ))}
                </motion.div>
              </section>
            )}

            {/* Services section */}
            {(activeFilter === 'all' || activeFilter === 'service') && serviceResults.length > 0 && (
              <section>
                {activeFilter === 'all' && (
                  <div className="flex items-center gap-2 mb-4">
                    <Wrench className="w-4 h-4 text-cream-500/50" />
                    <h2 className="text-sm font-semibold text-cream-300">Services</h2>
                    <span className="text-xs text-cream-500/40">({serviceResults.length})</span>
                  </div>
                )}
                <motion.div
                  variants={containerVariants}
                  initial="hidden"
                  animate="visible"
                  className="grid grid-cols-1 sm:grid-cols-2 gap-3"
                >
                  {serviceResults.map(result => {
                    const svc = result.item as Service
                    return (
                      <motion.div key={svc.id} variants={itemVariants}>
                        <div className="card p-4">
                          <h3 className="font-medium text-cream-100 mb-1 text-sm">{svc.name}</h3>
                          <p className="text-xs text-cream-400/60">{svc.description}</p>
                          {svc.department && (
                            <div className="mt-4 pt-4 border-t border-white/10 space-y-1.5">
                              <p className="text-xs font-medium text-cream-200">{svc.department.name}</p>
                              <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-cream-500/70">
                                {svc.department.email && <a className="hover:text-cream-300" href={`mailto:${svc.department.email}`}>{svc.department.email}</a>}
                                {svc.department.phone && <a className="hover:text-cream-300" href={`tel:${svc.department.phone}`}>{svc.department.phone}</a>}
                                {svc.department.location && <span>{svc.department.location}</span>}
                              </div>
                            </div>
                          )}
                        </div>
                      </motion.div>
                    )
                  })}
                </motion.div>
              </section>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

function EmptyState({ query }: { query: string }) {
  return (
    <motion.div
      variants={fadeInUp}
      initial="hidden"
      animate="visible"
      className="text-center py-20"
    >
      <div className="w-14 h-14 rounded-2xl bg-obsidian-700/60 border border-white/8 flex items-center justify-center mx-auto mb-4">
        <SlidersHorizontal className="w-6 h-6 text-cream-500/40" />
      </div>
      <h2 className="text-xl font-semibold text-cream-200 mb-2">
        No results found
      </h2>
      <p className="text-cream-400/60 text-sm mb-6 max-w-sm mx-auto">
        We couldn't find anything for <span className="text-cream-300">"{query}"</span>.
        Try different keywords or browse departments directly.
      </p>
      <div className="flex flex-wrap gap-2 justify-center">
        {['financial aid', 'housing', 'advising', 'parking', 'registrar'].map(term => (
          <a
            key={term}
            href={`/search?q=${encodeURIComponent(term)}`}
            className="tag-pill text-sm"
          >
            {term}
          </a>
        ))}
      </div>
    </motion.div>
  )
}
