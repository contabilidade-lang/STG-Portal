import React, { createContext, useContext, useState, useCallback } from 'react'
import { GlobalSearch, useGlobalSearchShortcut } from '../components/GlobalSearch'

interface SearchContextValue {
  openSearch: () => void
}

const SearchContext = createContext<SearchContextValue>({ openSearch: () => {} })

export function useSearch() {
  return useContext(SearchContext)
}

export function SearchProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false)
  const openSearch = useCallback(() => setOpen(true), [])

  // Ativa Cmd+K / Ctrl+K globalmente
  useGlobalSearchShortcut(openSearch)

  return (
    <SearchContext.Provider value={{ openSearch }}>
      {children}
      <GlobalSearch open={open} onClose={() => setOpen(false)} />
    </SearchContext.Provider>
  )
}
