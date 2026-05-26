import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Menu, X, GraduationCap, LayoutDashboard } from 'lucide-react'
import { cn } from '../../lib/utils'
import SearchBar from '../search/SearchBar'
import { useAuth } from '../../hooks/useAuth'

const NAV_LINKS = [
  { label: 'Departments', href: '/departments' },
  { label: 'Staff', href: '/staff' },
  { label: 'About', href: '/about' },
]

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const { pathname } = useLocation()
  const { isAdmin } = useAuth()
  const isHome = pathname === '/'

  return (
    <header className="sticky top-0 z-40 border-b border-white/6 bg-obsidian-900/80 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center gap-4 h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 flex-shrink-0 group">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-maroon-700 to-maroon-900 flex items-center justify-center ring-1 ring-white/10 group-hover:ring-maroon-700/40 transition-all">
              <GraduationCap className="w-4.5 h-4.5 text-cream-200" />
            </div>
            <div className="hidden sm:block">
              <span className="font-display font-semibold text-cream-100 text-lg leading-none tracking-tight">
                Dawg<span className="text-maroon-500">Directory</span>
              </span>
            </div>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-1 ml-2">
            {NAV_LINKS.map(link => (
              <Link
                key={link.href}
                to={link.href}
                className={cn(
                  'btn-ghost text-sm',
                  pathname.startsWith(link.href) && 'text-cream-100 bg-white/5'
                )}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Search — hidden on home page where hero has it */}
          <div className={cn('flex-1 max-w-sm hidden md:block', isHome && 'invisible')}>
            <SearchBar variant="nav" />
          </div>

          <div className="flex items-center gap-2 ml-auto">
            {isAdmin && (
              <Link to="/admin" className="btn-ghost text-sm hidden md:inline-flex">
                <LayoutDashboard className="w-4 h-4" />
                Admin
              </Link>
            )}

            {/* Mobile menu button */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="md:hidden btn-ghost p-2"
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="md:hidden border-t border-white/6 bg-obsidian-900/95 backdrop-blur-xl overflow-hidden"
          >
            <div className="px-4 py-4 space-y-1">
              <div className="mb-4">
                <SearchBar variant="nav" />
              </div>

              {NAV_LINKS.map(link => (
                <Link
                  key={link.href}
                  to={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    'block px-3 py-2.5 rounded-xl text-sm font-medium transition-colors',
                    pathname.startsWith(link.href)
                      ? 'bg-white/8 text-cream-100'
                      : 'text-cream-400 hover:text-cream-200 hover:bg-white/5'
                  )}
                >
                  {link.label}
                </Link>
              ))}

              {isAdmin && (
                <Link
                  to="/admin"
                  onClick={() => setMobileOpen(false)}
                  className="block px-3 py-2.5 rounded-xl text-sm font-medium text-cream-400 hover:text-cream-200 hover:bg-white/5 transition-colors"
                >
                  Admin Dashboard
                </Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
