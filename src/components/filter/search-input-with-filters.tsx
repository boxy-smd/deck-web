'use client'

import {
  Bookmark,
  GraduationCap,
  Search,
  TextCursor,
  User2,
} from 'lucide-react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useCallback, useEffect, useRef, useState } from 'react'

import { Input } from '../ui/input'

const filters = [
  { id: 'posts', label: 'Título', icon: TextCursor },
  { id: 'tags', label: 'Tags', icon: Bookmark },
  { id: 'students', label: 'Perfil', icon: User2 },
  { id: 'professors', label: 'Professor(a)', icon: GraduationCap },
]

export function SearchInputWithFilters() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const [query, setQuery] = useState('')
  const [showDropdown, setShowDropdown] = useState(false)
  // Mantém o texto enquanto o dropdown fecha com animação.
  const [shownQuery, setShownQuery] = useState('')
  const [activeFilter, setActiveFilter] = useState<string>('posts')
  const rootRef = useRef<HTMLDivElement>(null)

  const applyFiltersOnURL = useCallback(
    (type: string, value: string) => {
      const params = new URLSearchParams()

      if (value) {
        params.append('q', value.trim())
      }
      params.append('type', type)

      router.push(`/search?${params.toString()}`)
    },
    [router],
  )

  const handleFilterClick = (filterType: string) => {
    setActiveFilter(filterType)
    setShowDropdown(false)
    applyFiltersOnURL(filterType, query)
  }

  useEffect(() => {
    if (pathname !== '/search') {
      return
    }

    setQuery(searchParams.get('q') || '')
    setActiveFilter(searchParams.get('type') || 'posts')
  }, [pathname, searchParams])

  useEffect(() => {
    setShowDropdown(Boolean(query.trim()))
    if (query.trim()) {
      setShownQuery(query)
    }

    const handleClickOutside = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setShowDropdown(false)
      }
    }

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setShowDropdown(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleEscape)

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [query])

  function handleSubmit() {
    applyFiltersOnURL(activeFilter, query)
    setShowDropdown(false)
  }

  return (
    <div
      // z-30: acima da barra sticky de filtros (z-20) da página de busca
      ref={rootRef}
      className="relative z-30 flex w-[min(642px,calc(100vw-1.5rem))] justify-center md:w-[642px]"
    >
      {/* Ao clicar (foco), alarga um pouco só na horizontal, como o botão
          "Novo Projeto". O pai mantém a largura: o header não se mexe. */}
      <div className="relative w-full shrink-0 transition-[width] duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] md:w-[642px] md:focus-within:w-[674px]">
        <Search
          size={18}
          aria-hidden
          className="pointer-events-none absolute top-1/2 left-3.5 z-30 -translate-y-1/2 text-deck-darkest"
        />

        <Input
          className="relative z-20 w-full pl-[44px] hover:bg-deck-bg focus:border-deck-border"
          input-size="md"
          placeholder="Pesquisar"
          type="text"
          onChange={e => setQuery(e.target.value)}
          onFocus={() => setShowDropdown(Boolean(query.trim()))}
          onKeyDown={event => {
            if (event.key === 'Enter') {
              event.preventDefault()
              handleSubmit()
            }
          }}
          value={query}
        />

        <div
          data-open={showDropdown}
          inert={!showDropdown}
          className="absolute top-[calc(100%-6px)] left-0 z-10 grid w-full grid-rows-[1fr] rounded-b-lg border border-slate-300 bg-deck-bg pt-1.5 opacity-100 shadow-md transition-[grid-template-rows,opacity,translate] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] data-[open=false]:pointer-events-none data-[open=false]:-translate-y-1 data-[open=false]:grid-rows-[0fr] data-[open=false]:opacity-0"
        >
          <div className="min-h-0 overflow-hidden">
            {filters.map((filter, index) => (
              <button
                key={filter.id}
                className={`flex w-full cursor-pointer items-center gap-1 border-slate-200 border-t px-2 py-2.5 text-left text-deck-darkest transition-[opacity,translate,background-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] first:border-t-0 hover:bg-slate-100 ${showDropdown ? 'translate-y-0 opacity-100' : '-translate-y-1.5 opacity-0'} ${activeFilter === filter.id ? 'bg-slate-100' : ''}`}
                style={{
                  transitionDelay: showDropdown
                    ? `${60 + index * 50}ms`
                    : '0ms',
                }}
                onClick={() => handleFilterClick(filter.id)}
                type="button"
              >
                <span className="ml-2">
                  <filter.icon size={18} className="mr-4" />
                </span>
                <span className="truncate">
                  {filter.label} com “{shownQuery}”
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
