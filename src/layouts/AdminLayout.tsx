import { Outlet, Link, useLocation, Navigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  LayoutDashboard,
  Users,
  Building2,
  Tag,
  Settings,
  LogOut,
  GraduationCap,
  ChevronRight,
  BarChart2,
} from 'lucide-react'
import { cn } from '../lib/utils'
import { useAuth } from '../hooks/useAuth'
import { signOut } from '../services/auth'
import { isDemoMode } from '../lib/supabase'

const ADMIN_NAV = [
  { label: 'Dashboard', href: '/admin', icon: LayoutDashboard, exact: true },
  { label: 'Staff', href: '/admin/staff', icon: Users },
  { label: 'Departments', href: '/admin/departments', icon: Building2 },
  { label: 'Tags', href: '/admin/tags', icon: Tag },
  { label: 'Analytics', href: '/admin/analytics', icon: BarChart2 },
  { label: 'Settings', href: '/admin/settings', icon: Settings },
]

export default function AdminLayout() {
  const { pathname } = useLocation()
  const { isAdmin, isLoading, user } = useAuth()

  if (!isDemoMode && !isLoading && !isAdmin) {
    return <Navigate to="/admin/login" replace />
  }

  const handleSignOut = async () => {
    await signOut()
    window.location.href = '/'
  }

  return (
    <div className="flex min-h-screen bg-obsidian-950">
      {/* Sidebar */}
      <aside className="w-64 border-r border-white/6 bg-obsidian-900/50 flex flex-col sticky top-0 h-screen">
        {/* Brand */}
        <div className="p-5 border-b border-white/6">
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-maroon-700 to-maroon-900 flex items-center justify-center ring-1 ring-white/10">
              <GraduationCap className="w-3.5 h-3.5 text-cream-200" />
            </div>
            <div>
              <p className="text-sm font-semibold text-cream-100 font-display leading-none">
                Dawg<span className="text-maroon-500">Directory</span>
              </p>
              <p className="text-2xs text-cream-500/50 mt-0.5">Admin Dashboard</p>
            </div>
          </Link>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
          {ADMIN_NAV.map(item => {
            const active = item.exact
              ? pathname === item.href
              : pathname.startsWith(item.href) && !pathname.endsWith('/admin')
                ? true
                : pathname === item.href

            return (
              <Link
                key={item.href}
                to={item.href}
                className={cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all',
                  active
                    ? 'bg-maroon-800/30 text-cream-100 border border-maroon-700/20'
                    : 'text-cream-400/70 hover:text-cream-200 hover:bg-white/5'
                )}
              >
                <item.icon className="w-4 h-4 flex-shrink-0" />
                {item.label}
                {active && <ChevronRight className="w-3.5 h-3.5 ml-auto text-maroon-500/60" />}
              </Link>
            )
          })}
        </nav>

        {/* User footer */}
        <div className="p-3 border-t border-white/6">
          {(isDemoMode || user) && (
            <div className="px-3 py-2 mb-2 rounded-xl bg-obsidian-800/40">
              <p className="text-xs font-medium text-cream-300 truncate">
                {isDemoMode ? 'Demo Admin Mode' : user?.email}
              </p>
              <p className="text-2xs text-cream-500/50 mt-0.5">
                {isDemoMode ? 'No auth required' : 'Super Admin'}
              </p>
            </div>
          )}
          {!isDemoMode && (
            <button
              onClick={handleSignOut}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-cream-400/70 hover:text-cream-200 hover:bg-white/5 transition-all"
            >
              <LogOut className="w-4 h-4" />
              Sign out
            </button>
          )}
          <Link
            to="/"
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-cream-400/70 hover:text-cream-200 hover:bg-white/5 transition-all mt-0.5"
          >
            ← Back to site
          </Link>
        </div>
      </aside>

      {/* Content */}
      <main className="flex-1 overflow-auto">
        <motion.div
          key={pathname}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="min-h-screen"
        >
          <Outlet />
        </motion.div>
      </main>
    </div>
  )
}
