import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { ArrowRight, Sparkles, Search, BookOpen, Users } from 'lucide-react'
import SearchBar from '../components/search/SearchBar'
import DepartmentCard from '../components/departments/DepartmentCard'
import StaffCard from '../components/staff/StaffCard'
import { DepartmentCardSkeleton, StaffCardSkeleton } from '../components/ui/Skeleton'
import { getFeaturedDepartmentsAsync } from '../services/departments'
import { getFeaturedStaffAsync } from '../services/staff'
import { heroContainerVariants, heroItemVariants, containerVariants, itemVariants } from '../animations/variants'

const POPULAR_SEARCHES = [
  'financial aid', 'change major', 'parking permit', 'FAFSA',
  'scholarships', 'housing', 'CIS advisor', 'cybersecurity',
]

export default function Home() {
  const { data: departments = [], isLoading: depsLoading } = useQuery({
    queryKey: ['departments', 'featured'],
    queryFn: getFeaturedDepartmentsAsync,
  })

  const { data: featuredStaff = [], isLoading: staffLoading } = useQuery({
    queryKey: ['staff', 'featured'],
    queryFn: getFeaturedStaffAsync,
  })

  return (
    <div className="flex flex-col">
      {/* ── Hero ─────────────────────────────────────────────────── */}
      <section className="relative min-h-[88vh] flex flex-col items-center justify-center overflow-hidden px-4">
        {/* Background atmosphere */}
        <div className="absolute inset-0 pointer-events-none" aria-hidden>
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[500px] rounded-full bg-navy-900/30 blur-3xl" />
          <div className="absolute top-1/3 left-1/4 w-96 h-96 rounded-full bg-maroon-950/30 blur-3xl" />
          <div className="absolute bottom-1/4 right-1/4 w-72 h-72 rounded-full bg-navy-800/20 blur-3xl" />
          {/* Subtle grid */}
          <div
            className="absolute inset-0 opacity-[0.015]"
            style={{
              backgroundImage: `linear-gradient(rgba(245,240,232,0.4) 1px, transparent 1px),
                                linear-gradient(90deg, rgba(245,240,232,0.4) 1px, transparent 1px)`,
              backgroundSize: '60px 60px',
            }}
          />
        </div>

        <motion.div
          variants={heroContainerVariants}
          initial="hidden"
          animate="visible"
          className="relative z-10 w-full max-w-3xl mx-auto text-center"
        >
          {/* Eyebrow */}
          <motion.div variants={heroItemVariants} className="mb-6">
            <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-maroon-900/30 border border-maroon-700/25 text-maroon-400 text-xs font-medium">
              <Sparkles className="w-3 h-3" />
              Louisiana Tech University
            </span>
          </motion.div>

          {/* Headline */}
          <motion.div variants={heroItemVariants}>
            <h1 className="font-display text-5xl sm:text-6xl md:text-7xl font-light text-cream-100 leading-[1.08] tracking-tight mb-4">
              Find the right
              <br />
              <span className="italic text-cream-300/80">person, fast.</span>
            </h1>
          </motion.div>

          {/* Sub */}
          <motion.p
            variants={heroItemVariants}
            className="text-base sm:text-lg text-cream-400/60 max-w-xl mx-auto mb-10 leading-relaxed"
          >
            DawgDirectory intelligently routes your question to the correct office, advisor, or staff member — no more digging through fragmented websites.
          </motion.p>

          {/* Search */}
          <motion.div variants={heroItemVariants} className="mb-8 text-left">
            <SearchBar variant="hero" autoFocus />
          </motion.div>

          {/* Popular */}
          <motion.div variants={heroItemVariants}>
            <p className="text-xs text-cream-500/40 mb-3 uppercase tracking-widest font-medium">Popular searches</p>
            <div className="flex flex-wrap gap-2 justify-center">
              {POPULAR_SEARCHES.map(term => (
                <Link
                  key={term}
                  to={`/search?q=${encodeURIComponent(term)}`}
                  className="tag-pill text-xs"
                >
                  {term}
                </Link>
              ))}
            </div>
          </motion.div>
        </motion.div>

        {/* Scroll indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2, duration: 0.5 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
        >
          <div className="w-px h-8 bg-gradient-to-b from-cream-400/20 to-transparent" />
        </motion.div>
      </section>

      {/* ── Stats Strip ───────────────────────────────────────────── */}
      <section className="border-y border-white/6 bg-obsidian-800/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid grid-cols-3 gap-4 sm:gap-8"
          >
            {[
              { label: 'Departments', value: '10+', icon: BookOpen },
              { label: 'Staff Members', value: '15+', icon: Users },
              { label: 'Searchable Topics', value: '20+', icon: Search },
            ].map(stat => (
              <motion.div
                key={stat.label}
                variants={itemVariants}
                className="flex flex-col sm:flex-row items-center sm:items-start gap-2 sm:gap-3 text-center sm:text-left"
              >
                <div className="w-8 h-8 rounded-lg bg-navy-800/60 flex items-center justify-center flex-shrink-0 border border-white/6">
                  <stat.icon className="w-4 h-4 text-navy-400" />
                </div>
                <div>
                  <p className="text-xl font-display font-semibold text-cream-100">{stat.value}</p>
                  <p className="text-xs text-cream-500/50">{stat.label}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── Featured Departments ────────────────────────────────────── */}
      <section className="py-16 sm:py-20 px-4 sm:px-6 max-w-7xl mx-auto w-full">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4 }}
          className="flex items-end justify-between mb-8"
        >
          <div>
            <p className="section-label mb-2">Departments</p>
            <h2 className="font-display text-3xl sm:text-4xl font-light text-cream-100">
              Where do you need to go?
            </h2>
          </div>
          <Link
            to="/departments"
            className="btn-ghost text-sm hidden sm:inline-flex"
          >
            All departments <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </motion.div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
        >
          {depsLoading
            ? Array.from({ length: 6 }).map((_, i) => <DepartmentCardSkeleton key={i} />)
            : departments.map(dept => (
                <DepartmentCard key={dept.id} department={dept} variant="featured" />
              ))
          }
        </motion.div>

        <div className="mt-6 sm:hidden flex justify-center">
          <Link to="/departments" className="btn-secondary text-sm">
            All departments <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </section>

      {/* ── How it works ─────────────────────────────────────────────── */}
      <section className="py-16 sm:py-20 border-t border-white/6 bg-obsidian-800/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4 }}
            className="text-center mb-12"
          >
            <p className="section-label mb-3">How it works</p>
            <h2 className="font-display text-3xl sm:text-4xl font-light text-cream-100">
              Your questions, answered
            </h2>
          </motion.div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid grid-cols-1 sm:grid-cols-3 gap-6"
          >
            {[
              {
                step: '01',
                title: 'Type what you need',
                desc: 'Search naturally — "I need help with FAFSA" or "parking pass" or just "cybersecurity advisor."',
              },
              {
                step: '02',
                title: 'Get routed intelligently',
                desc: 'DawgDirectory matches your query to the right office, department, or staff member — not a long list of links.',
              },
              {
                step: '03',
                title: 'Contact directly',
                desc: 'Get the name, email, phone, office location, and hours — everything you need to take the next step.',
              },
            ].map(item => (
              <motion.div
                key={item.step}
                variants={itemVariants}
                className="card p-6 relative"
              >
                <div className="text-5xl font-display font-light text-cream-100/5 absolute top-4 right-5 select-none">
                  {item.step}
                </div>
                <div className="w-8 h-8 rounded-lg bg-maroon-900/40 border border-maroon-800/30 flex items-center justify-center mb-4">
                  <span className="text-xs font-bold text-maroon-400">{item.step}</span>
                </div>
                <h3 className="font-semibold text-cream-100 mb-2">{item.title}</h3>
                <p className="text-sm text-cream-400/60 leading-relaxed">{item.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── Featured Staff ────────────────────────────────────────────── */}
      <section className="py-16 sm:py-20 px-4 sm:px-6 max-w-7xl mx-auto w-full">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4 }}
          className="flex items-end justify-between mb-8"
        >
          <div>
            <p className="section-label mb-2">Key Contacts</p>
            <h2 className="font-display text-3xl sm:text-4xl font-light text-cream-100">
              People who can help
            </h2>
          </div>
          <Link to="/staff" className="btn-ghost text-sm hidden sm:inline-flex">
            All staff <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </motion.div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
        >
          {staffLoading
            ? Array.from({ length: 4 }).map((_, i) => <StaffCardSkeleton key={i} />)
            : featuredStaff.slice(0, 4).map(staff => (
                <StaffCard key={staff.id} staff={staff} variant="featured" />
              ))
          }
        </motion.div>

        <div className="mt-6 sm:hidden flex justify-center">
          <Link to="/staff" className="btn-secondary text-sm">
            All staff <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </section>

      {/* ── CTA ──────────────────────────────────────────────────────── */}
      <section className="py-20 border-t border-white/6 bg-gradient-to-b from-obsidian-800/20 to-obsidian-900">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <h2 className="font-display text-4xl sm:text-5xl font-light text-cream-100 mb-4">
              Still not sure{' '}
              <span className="italic text-cream-400/70">who to call?</span>
            </h2>
            <p className="text-cream-400/60 mb-8 max-w-md mx-auto">
              Just search — DawgDirectory will figure out where to send you.
            </p>
            <Link to="/search" className="btn-primary text-base px-7 py-3">
              Start searching
              <ArrowRight className="w-4 h-4" />
            </Link>
          </motion.div>
        </div>
      </section>
    </div>
  )
}
