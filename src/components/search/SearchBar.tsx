import { useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, X, ArrowRight, Loader2, TrendingUp, Wrench } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { cn } from '../../lib/utils'
import { useSearch } from '../../hooks/useSearch'
import { searchDropdownVariants, containerVariants, itemVariants } from '../../animations/variants'
import Avatar from '../ui/Avatar'
import DepartmentIcon from '../ui/DepartmentIcon'
import type { Staff, Department, SearchResult, Service } from '../../types'
import { SearchResultSkeleton } from '../ui/Skeleton'

interface SearchBarProps {
  variant?: 'hero' | 'nav' | 'page'
  placeholder?: string
  autoFocus?: boolean
  className?: string
}

export default function SearchBar({
  variant = 'hero',
  placeholder = 'Search for anything — "financial aid", "change major", "parking"…',
  autoFocus = false,
  className,
}: SearchBarProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const navigate = useNavigate()

  const {
    query,
    results,
    suggestions,
    isLoading,
    isOpen,
    setIsOpen,
    handleQueryChange,
    handleSubmit,
    handleSuggestionClick,
    clearSearch,
  } = useSearch()

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter') {
        e.preventDefault()
        if (results.length > 0) {
          handleSubmit()
        } else if (query.trim()) {
          navigate(`/search?q=${encodeURIComponent(query.trim())}`)
          setIsOpen(false)
        }
      }
      if (e.key === 'Escape') {
        setIsOpen(false)
        inputRef.current?.blur()
      }
    },
    [results, query, handleSubmit, navigate, setIsOpen]
  )

  const isHero = variant === 'hero'
  const isNav = variant === 'nav'

  return (
    <div
      ref={containerRef}
      className={cn('relative w-full', className)}
      onBlur={(e) => {
        if (!containerRef.current?.contains(e.relatedTarget as Node)) {
          setTimeout(() => setIsOpen(false), 150)
        }
      }}
    >
      {/* Search Input */}
      <div
        className={cn(
          'relative flex items-center gap-3 rounded-2xl border transition-all duration-200',
          isHero && [
            'bg-obsidian-800/80 backdrop-blur-md',
            'border-white/8',
            'shadow-search',
            isOpen ? 'border-maroon-700/40 ring-1 ring-maroon-700/20' : 'hover:border-white/12',
            'px-5 py-4',
          ],
          isNav && [
            'bg-obsidian-800/60 backdrop-blur-sm',
            'border-white/6',
            isOpen ? 'border-maroon-700/30' : 'hover:border-white/10',
            'px-4 py-2.5',
          ],
          variant === 'page' && [
            'bg-obsidian-800',
            'border-white/8',
            isOpen ? 'border-maroon-700/40 ring-1 ring-maroon-700/20' : 'hover:border-white/12',
            'px-5 py-4',
          ],
        )}
      >
        {isLoading ? (
          <Loader2 className={cn('flex-shrink-0 text-cream-500/60 animate-spin', isHero ? 'w-5 h-5' : 'w-4 h-4')} />
        ) : (
          <Search className={cn('flex-shrink-0 text-cream-500/50', isHero ? 'w-5 h-5' : 'w-4 h-4')} />
        )}

        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => handleQueryChange(e.target.value)}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder={isNav ? 'Search…' : placeholder}
          autoFocus={autoFocus}
          className={cn(
            'flex-1 bg-transparent outline-none text-cream-200 placeholder-cream-500/40',
            'min-w-0',
            isHero ? 'text-base' : 'text-sm',
          )}
          aria-label="Search DawgDirectory"
          aria-autocomplete="list"
          aria-expanded={isOpen}
          role="combobox"
        />

        <AnimatePresence>
          {query && (
            <motion.button
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ duration: 0.15 }}
              onClick={clearSearch}
              className="flex-shrink-0 p-1 rounded-md text-cream-500/50 hover:text-cream-300 hover:bg-white/5 transition-all"
              aria-label="Clear search"
            >
              <X className="w-3.5 h-3.5" />
            </motion.button>
          )}
        </AnimatePresence>

        {isHero && (
          <button
            onClick={() => handleSubmit()}
            className="flex-shrink-0 btn-primary py-2 px-4 text-sm"
          >
            Search
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Dropdown Results */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            variants={searchDropdownVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className={cn(
              'absolute left-0 right-0 z-50 mt-2',
              'bg-obsidian-800/95 backdrop-blur-xl',
              'border border-white/8 rounded-2xl',
              'shadow-search overflow-hidden',
            )}
          >
            {isLoading ? (
              <div className="p-3 space-y-2">
                {[1, 2, 3].map(i => <SearchResultSkeleton key={i} />)}
              </div>
            ) : results.length > 0 ? (
              <div className="p-2">
                <motion.div variants={containerVariants} initial="hidden" animate="visible">
                  {results.slice(0, 8).map((result) => (
                    <motion.div key={result.item.id} variants={itemVariants}>
                      <SearchDropdownItem result={result} onSelect={() => setIsOpen(false)} />
                    </motion.div>
                  ))}
                </motion.div>

                <div className="border-t border-white/6 mt-2 pt-2 px-2">
                  <button
                    onClick={() => handleSubmit()}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-lg hover:bg-white/5 transition-colors text-sm text-cream-400 hover:text-cream-200"
                  >
                    <span>See all results for "{query}"</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ) : query ? (
              <div className="p-6 text-center">
                <p className="text-cream-400 text-sm">No results for <span className="text-cream-200">"{query}"</span></p>
                <p className="text-cream-500/60 text-xs mt-1">Try different keywords or browse departments</p>
              </div>
            ) : (
              <div className="p-3">
                <div className="px-2 pb-2">
                  <span className="section-label flex items-center gap-1.5">
                    <TrendingUp className="w-3 h-3" />
                    Popular searches
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5 px-2">
                  {suggestions.map((s) => (
                    <button
                      key={s}
                      onClick={() => handleSuggestionClick(s)}
                      className="tag-pill"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function SearchDropdownItem({
  result,
  onSelect,
}: {
  result: SearchResult
  onSelect: () => void
}) {
  const navigate = useNavigate()

  const handleClick = () => {
    onSelect()
    if (result.type === 'staff') {
      navigate(`/staff/${result.item.id}`)
    } else if (result.type === 'department') {
      navigate(`/departments/${(result.item as Department).slug}`)
    } else {
      navigate(`/search?q=${encodeURIComponent((result.item as Service).name)}`)
    }
  }

  if (result.type === 'staff') {
    const staff = result.item as Staff
    return (
      <button
        onClick={handleClick}
        className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-white/5 transition-colors text-left group"
      >
        <Avatar name={staff.full_name} imageUrl={staff.image_url} size="sm" />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-cream-200 truncate group-hover:text-cream-100">
            {staff.full_name}
          </p>
          <p className="text-xs text-cream-500/70 truncate">
            {staff.title} · {staff.department?.short_name ?? staff.department?.name}
          </p>
        </div>
        <span className="text-2xs text-cream-500/40 flex-shrink-0">Staff</span>
      </button>
    )
  }

  if (result.type === 'department') {
    const dept = result.item as Department
    return (
      <button
        onClick={handleClick}
        className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-white/5 transition-colors text-left group"
      >
        <DepartmentIcon icon={dept.icon} color={dept.color} size="sm" />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-cream-200 truncate group-hover:text-cream-100">
            {dept.name}
          </p>
          <p className="text-xs text-cream-500/70 truncate">{dept.location}</p>
        </div>
        <span className="text-2xs text-cream-500/40 flex-shrink-0">Dept</span>
      </button>
    )
  }

  if (result.type === 'service') {
    const service = result.item as Service
    return (
      <button
        onClick={handleClick}
        className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-white/5 transition-colors text-left group"
      >
        <div className="w-8 h-8 rounded-lg bg-maroon-900/30 border border-maroon-800/30 flex items-center justify-center flex-shrink-0">
          <Wrench className="w-3.5 h-3.5 text-maroon-300" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-cream-200 truncate group-hover:text-cream-100">
            {service.name}
          </p>
          <p className="text-xs text-cream-500/70 truncate">{service.description}</p>
        </div>
        <span className="text-2xs text-cream-500/40 flex-shrink-0">Service</span>
      </button>
    )
  }

  return null
}
