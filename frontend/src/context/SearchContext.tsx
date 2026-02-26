import React, { createContext, useContext, useMemo, useState } from 'react'

type SearchValue = {
  query: string
  setQuery: (q: string) => void
  category: 'all' | 'shirt' | 'pant'
  setCategory: (c: 'all' | 'shirt' | 'pant') => void
}

const SearchContext = createContext<SearchValue | undefined>(undefined)

export function SearchProvider({ children }: { children: React.ReactNode }) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<'all' | 'shirt' | 'pant'>('all')

  const value = useMemo(() => ({ query, setQuery, category, setCategory }), [query, category])
  return <SearchContext.Provider value={value}>{children}</SearchContext.Provider>
}

export function useSearch() {
  const ctx = useContext(SearchContext)
  if (!ctx) throw new Error('useSearch must be used within SearchProvider')
  return ctx
}

export default SearchContext
