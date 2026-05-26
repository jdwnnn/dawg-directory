import { useState, useCallback, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { search, getSuggestions, POPULAR_SEARCHES } from '../services/search'
import type { SearchResult, SearchFilters } from '../types'
import { debounce } from '../lib/utils'

export function useSearch() {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchResult[]>([])
  const [suggestions, setSuggestions] = useState<string[]>(POPULAR_SEARCHES.slice(0, 6))
  const [isLoading, setIsLoading] = useState(false)
  const [isOpen, setIsOpen] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const debouncedSearch = useRef(
    debounce(async (q: string, filters: SearchFilters) => {
      if (!q.trim()) {
        setResults([])
        setSuggestions(POPULAR_SEARCHES.slice(0, 6))
        setIsLoading(false)
        return
      }

      try {
        const res = await search(q, filters)
        setResults(res)
        setSuggestions(getSuggestions(q))
        setError(null)
      } catch {
        setError('Search unavailable. Please try again.')
      } finally {
        setIsLoading(false)
      }
    }, 200)
  ).current

  const handleQueryChange = useCallback(
    (value: string, filters: SearchFilters = {}) => {
      setQuery(value)
      if (value.trim()) {
        setIsLoading(true)
        setIsOpen(true)
        debouncedSearch(value, filters)
      } else {
        setResults([])
        setIsLoading(false)
      }
    },
    [debouncedSearch]
  )

  const handleSubmit = useCallback(
    (q?: string) => {
      const searchQuery = q ?? query
      if (!searchQuery.trim()) return
      setIsOpen(false)
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`)
    },
    [query, navigate]
  )

  const handleSuggestionClick = useCallback(
    (suggestion: string) => {
      setQuery(suggestion)
      setIsOpen(false)
      navigate(`/search?q=${encodeURIComponent(suggestion)}`)
    },
    [navigate]
  )

  const clearSearch = useCallback(() => {
    setQuery('')
    setResults([])
    setSuggestions(POPULAR_SEARCHES.slice(0, 6))
    setIsOpen(false)
  }, [])

  return {
    query,
    results,
    suggestions,
    isLoading,
    isOpen,
    error,
    setIsOpen,
    handleQueryChange,
    handleSubmit,
    handleSuggestionClick,
    clearSearch,
  }
}

export function useSearchPage(initialQuery: string) {
  const [query, setQuery] = useState(initialQuery)
  const [results, setResults] = useState<SearchResult[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [filters, setFilters] = useState<SearchFilters>({})
  const navigate = useNavigate()

  const runSearch = useCallback(async (q: string, f: SearchFilters = {}) => {
    if (!q.trim()) {
      setResults([])
      return
    }
    setIsLoading(true)
    try {
      const res = await search(q, f)
      setResults(res)
    } catch {
      setResults([])
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    runSearch(initialQuery, filters)
  }, [initialQuery, filters, runSearch])

  const handleNewSearch = useCallback(
    (q: string) => {
      navigate(`/search?q=${encodeURIComponent(q)}`)
    },
    [navigate]
  )

  return {
    query,
    setQuery,
    results,
    isLoading,
    filters,
    setFilters,
    handleNewSearch,
  }
}
