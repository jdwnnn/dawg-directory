import { Link } from 'react-router-dom'
import { GraduationCap, ExternalLink } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="border-t border-white/6 bg-obsidian-900/60 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5 mb-3">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-maroon-700 to-maroon-900 flex items-center justify-center ring-1 ring-white/10">
                <GraduationCap className="w-4 h-4 text-cream-200" />
              </div>
              <span className="font-display font-semibold text-cream-100 text-base">
                Dawg<span className="text-maroon-500">Directory</span>
              </span>
            </div>
            <p className="text-sm text-cream-500/60 leading-relaxed max-w-xs">
              The modern intelligent front door to Louisiana Tech University administration. Find the right person, fast.
            </p>
            <p className="text-xs text-cream-500/40 mt-4">
              An unofficial student-built tool. Not affiliated with Louisiana Tech University.
            </p>
          </div>

          {/* Navigate */}
          <div>
            <p className="section-label mb-3">Navigate</p>
            <ul className="space-y-2">
              {[
                { label: 'Search', href: '/search' },
                { label: 'Departments', href: '/departments' },
                { label: 'All Staff', href: '/staff' },
                { label: 'About', href: '/about' },
              ].map(link => (
                <li key={link.href}>
                  <Link
                    to={link.href}
                    className="text-sm text-cream-500/60 hover:text-cream-300 transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Official Links */}
          <div>
            <p className="section-label mb-3">Official Links</p>
            <ul className="space-y-2">
              {[
                { label: 'Louisiana Tech', href: 'https://www.latech.edu' },
                { label: 'myTech Portal', href: 'https://mytech.latech.edu' },
                { label: 'Moodle LMS', href: 'https://moodle.latech.edu' },
                { label: 'LA Tech Library', href: 'https://library.latech.edu' },
              ].map(link => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-cream-500/60 hover:text-cream-300 transition-colors inline-flex items-center gap-1"
                  >
                    {link.label}
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="border-t border-white/6 mt-8 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-cream-500/40">
            © {new Date().getFullYear()} DawgDirectory. Built for Louisiana Tech students.
          </p>
          <div className="flex items-center gap-4">
            <Link to="/admin/login" className="text-xs text-cream-500/30 hover:text-cream-500/60 transition-colors">
              Admin
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
