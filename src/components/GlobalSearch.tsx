import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Icon } from './ui/Icon'
import { apolicesService } from '../services/apolices.service'
import { seguradosService } from '../services/segurados.service'
import { sinistrosService } from '../services/sinistros.service'
import { cotacoesService } from '../services/cotacoes.service'
import { useKeyboardShortcut } from '../hooks/useKeyboardShortcut'

// ─── Tipos ────────────────────────────────────────────────────────────────────

type ResultType = 'apolice' | 'segurado' | 'sinistro' | 'cotacao'

interface SearchResult {
  id: string
  type: ResultType
  title: string
  subtitle: string
  meta: string
  href: string
}

// ─── Configuração de grupos ────────────────────────────────────────────────────

const GROUP_CONFIG: Record<ResultType, {
  label: string
  icon: string
  color: string
  bg: string
  border: string
}> = {
  apolice:  { label: 'Apólices',  icon: '📋', color: 'var(--stg-navy)', bg: '#eff6ff', border: '#93c5fd' },
  segurado: { label: 'Segurados', icon: '👤', color: '#16a34a',          bg: '#f0fdf4', border: '#86efac' },
  sinistro: { label: 'Sinistros', icon: '🚨', color: '#b45309',          bg: '#fffbeb', border: '#fcd34d' },
  cotacao:  { label: 'Cotações',  icon: '📝', color: '#7c3aed',          bg: '#f5f3ff', border: '#c4b5fd' },
}

const STATUS_COLOR: Record<string, string> = {
  ativa: '#16a34a', vencida: '#dc2626', cancelada: '#6b7280',
  suspensa: '#d97706', aguardando_emissao: '#2563eb',
  aviso: '#6b7280', regulacao: '#d97706', aprovado: '#16a34a',
  pago: '#059669', negado: '#dc2626',
  em_analise: '#2563eb', aguardando_subscricao: '#7c3aed',
  proposta: '#0891b2', emitida: '#16a34a', recusada: '#dc2626',
  pendente_informacao: '#d97706',
}

// ─── Hook de busca ────────────────────────────────────────────────────────────

function useGlobalSearch(query: string) {
  const { data: apolices = [] } = useQuery({
    queryKey: ['apolices', 'list', undefined],
    queryFn:  () => apolicesService.listApolices(),
    staleTime: 60_000,
  })
  const { data: segurados = [] } = useQuery({
    queryKey: ['segurados', 'list', undefined],
    queryFn:  () => seguradosService.listSegurados(),
    staleTime: 60_000,
  })
  const { data: sinistros = [] } = useQuery({
    queryKey: ['sinistros', 'list', undefined],
    queryFn:  () => sinistrosService.listSinistros(),
    staleTime: 60_000,
  })
  const { data: cotacoes = [] } = useQuery({
    queryKey: ['cotacoes', 'list', undefined],
    queryFn:  () => cotacoesService.listCotacoes(),
    staleTime: 60_000,
  })

  return useMemo<Record<ResultType, SearchResult[]>>(() => {
    const q = query.trim().toLowerCase()
    if (q.length < 2) return { apolice: [], segurado: [], sinistro: [], cotacao: [] }

    const result: Record<ResultType, SearchResult[]> = {
      apolice: [], segurado: [], sinistro: [], cotacao: [],
    }

    // Apólices
    apolices.forEach(a => {
      if (
        a.numero.toLowerCase().includes(q) ||
        a.seguradoNome.toLowerCase().includes(q) ||
        a.produtoNome.toLowerCase().includes(q)
      ) {
        result.apolice.push({
          id: a.id, type: 'apolice',
          title: `Apólice ${a.numero}`,
          subtitle: a.seguradoNome,
          meta: a.status,
          href: `/apolices/${a.id}`,
        })
      }
    })

    // Segurados
    segurados.forEach(s => {
      if (
        s.nome.toLowerCase().includes(q) ||
        s.documento.toLowerCase().includes(q) ||
        (s.email ?? '').toLowerCase().includes(q)
      ) {
        result.segurado.push({
          id: s.id, type: 'segurado',
          title: s.nome,
          subtitle: s.documento,
          meta: s.tipo,
          href: `/segurados/${s.id}`,
        })
      }
    })

    // Sinistros
    sinistros.forEach(s => {
      if (
        s.numero.toLowerCase().includes(q) ||
        s.apoliceNumero.toLowerCase().includes(q) ||
        (s.seguradoNome ?? '').toLowerCase().includes(q)
      ) {
        result.sinistro.push({
          id: s.id, type: 'sinistro',
          title: `Sinistro ${s.numero}`,
          subtitle: s.seguradoNome ?? s.apoliceNumero,
          meta: s.status,
          href: `/sinistros/${s.id}`,
        })
      }
    })

    // Cotações
    cotacoes.forEach(c => {
      if (
        c.numero.toLowerCase().includes(q) ||
        c.seguradoNome.toLowerCase().includes(q) ||
        c.produtoNome.toLowerCase().includes(q)
      ) {
        result.cotacao.push({
          id: c.id, type: 'cotacao',
          title: `Cotação ${c.numero}`,
          subtitle: c.seguradoNome,
          meta: c.status,
          href: `/cotacoes`,
        })
      }
    })

    return result
  }, [query, apolices, segurados, sinistros, cotacoes])
}

// ─── Componente principal ─────────────────────────────────────────────────────

interface GlobalSearchProps {
  isOpen: boolean
  onClose: () => void
}

const RESULT_TYPES: ResultType[] = ['apolice', 'segurado', 'sinistro', 'cotacao']
const MAX_PER_GROUP = 5

export function GlobalSearch({ isOpen, onClose }: GlobalSearchProps) {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [debouncedQuery, setDebouncedQuery] = useState('')
  const [cursor, setCursor] = useState(-1)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)

  // debounce 250ms
  useEffect(() => {
    const t = setTimeout(() => setDebouncedQuery(query), 250)
    return () => clearTimeout(t)
  }, [query])

  // autofocus ao abrir
  useEffect(() => {
    if (isOpen) {
      setQuery('')
      setDebouncedQuery('')
      setCursor(-1)
      setTimeout(() => inputRef.current?.focus(), 50)
    }
  }, [isOpen])

  // fechar com Esc
  useKeyboardShortcut(['Escape'], onClose, { enabled: isOpen })

  const grouped = useGlobalSearch(debouncedQuery)

  // lista flat para navegação por teclado
  const flatResults = useMemo(() => {
    const list: SearchResult[] = []
    RESULT_TYPES.forEach(type => {
      grouped[type].slice(0, MAX_PER_GROUP).forEach(r => list.push(r))
    })
    return list
  }, [grouped])

  const totalResults = flatResults.length

  // navegação ↑↓
  useEffect(() => {
    if (!isOpen) return
    function handler(e: KeyboardEvent) {
      if (e.key === 'ArrowDown') {
        e.preventDefault()
        setCursor(c => Math.min(c + 1, totalResults - 1))
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        setCursor(c => Math.max(c - 1, 0))
      } else if (e.key === 'Enter') {
        e.preventDefault()
        if (cursor >= 0 && cursor < totalResults) {
          handleSelect(flatResults[cursor])
        }
      }
    }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [isOpen, cursor, totalResults, flatResults])

  // scroll do item destacado para dentro da view
  useEffect(() => {
    if (cursor < 0) return
    const item = listRef.current?.querySelector(`[data-idx="${cursor}"]`) as HTMLElement | null
    item?.scrollIntoView({ block: 'nearest' })
  }, [cursor])

  function handleSelect(result: SearchResult) {
    navigate(result.href)
    onClose()
  }

  if (!isOpen) return null

  // índice acumulado para o cursor
  let globalIdx = 0

  return (
    <>
      {/* Overlay */}
      <div
        onClick={onClose}
        style={{
          position: 'fixed', inset: 0,
          background: 'rgba(0,0,0,0.45)',
          zIndex: 10000,
          backdropFilter: 'blur(2px)',
          animation: 'fadeIn .15s ease-out',
        }}
      />

      {/* Modal */}
      <div
        style={{
          position: 'fixed',
          top: '12vh',
          left: '50%',
          transform: 'translateX(-50%)',
          width: '100%',
          maxWidth: 640,
          background: '#fff',
          borderRadius: 14,
          boxShadow: '0 24px 80px rgba(0,0,0,0.22)',
          zIndex: 10001,
          overflow: 'hidden',
          animation: 'slideDown .18s ease-out',
        }}
      >
        <style>{`
          @keyframes fadeIn { from { opacity:0 } to { opacity:1 } }
          @keyframes slideDown { from { opacity:0; transform:translateX(-50%) translateY(-12px) } to { opacity:1; transform:translateX(-50%) translateY(0) } }
        `}</style>

        {/* Input */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 12,
          padding: '14px 16px', borderBottom: '1px solid #f3f4f6',
        }}>
          <span style={{ fontSize: 18, color: '#9ca3af', flexShrink: 0 }}>🔍</span>
          <input
            ref={inputRef}
            value={query}
            onChange={e => { setQuery(e.target.value); setCursor(-1) }}
            placeholder="Buscar apólice, segurado, sinistro, cotação…"
            style={{
              flex: 1, border: 'none', outline: 'none',
              fontSize: 16, color: '#111827',
              background: 'transparent',
            }}
          />
          {query && (
            <button
              onClick={() => { setQuery(''); setCursor(-1); inputRef.current?.focus() }}
              style={{ border: 'none', background: 'none', cursor: 'pointer', color: '#9ca3af', fontSize: 18, lineHeight: 1 }}
            >
              ×
            </button>
          )}
          <kbd style={{
            padding: '3px 7px', borderRadius: 5,
            background: '#f3f4f6', border: '1px solid #e5e7eb',
            fontSize: 11, color: '#6b7280', fontFamily: 'monospace',
            flexShrink: 0,
          }}>
            Esc
          </kbd>
        </div>

        {/* Resultados */}
        <div ref={listRef} style={{ maxHeight: 420, overflowY: 'auto' }}>
          {debouncedQuery.length < 2 ? (
            <div style={{ padding: '32px 20px', textAlign: 'center', color: '#9ca3af', fontSize: 14 }}>
              <div style={{ fontSize: 32, marginBottom: 8 }}>🔍</div>
              <div>Digite pelo menos 2 caracteres para buscar</div>
              <div style={{ fontSize: 12, marginTop: 6 }}>apólices, segurados, sinistros, cotações</div>
            </div>
          ) : totalResults === 0 ? (
            <div style={{ padding: '32px 20px', textAlign: 'center', color: '#9ca3af', fontSize: 14 }}>
              <div style={{ fontSize: 32, marginBottom: 8 }}>😶</div>
              <div style={{ fontWeight: 600, color: '#374151' }}>Nada encontrado para "{debouncedQuery}"</div>
              <div style={{ fontSize: 12, marginTop: 6 }}>Tente um número de apólice, nome do segurado ou sinistro</div>
            </div>
          ) : (
            RESULT_TYPES.map(type => {
              const items = grouped[type]
              if (items.length === 0) return null
              const cfg = GROUP_CONFIG[type]
              const shown = items.slice(0, MAX_PER_GROUP)

              return (
                <div key={type}>
                  {/* Cabeçalho do grupo */}
                  <div style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    padding: '10px 16px 6px',
                    borderTop: '1px solid #f3f4f6',
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <span style={{ fontSize: 14 }}>{cfg.icon}</span>
                      <span style={{ fontSize: 11, fontWeight: 700, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.07em' }}>
                        {cfg.label}
                      </span>
                      <span style={{
                        fontSize: 10, padding: '1px 6px', borderRadius: 999,
                        background: cfg.bg, color: cfg.color,
                        border: `1px solid ${cfg.border}`, fontWeight: 700,
                      }}>
                        {items.length}
                      </span>
                    </div>
                    {items.length > MAX_PER_GROUP && (
                      <button
                        style={{ fontSize: 11, color: cfg.color, background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600 }}
                        onClick={() => { navigate(`/${type}s`); onClose() }}
                      >
                        ver todos →
                      </button>
                    )}
                  </div>

                  {/* Itens */}
                  {shown.map(result => {
                    const idx = globalIdx++
                    const isActive = cursor === idx
                    const statusColor = STATUS_COLOR[result.meta] ?? '#6b7280'

                    return (
                      <div
                        key={result.id}
                        data-idx={idx}
                        onClick={() => handleSelect(result)}
                        onMouseEnter={() => setCursor(idx)}
                        style={{
                          display: 'flex', alignItems: 'center', gap: 12,
                          padding: '9px 16px',
                          background: isActive ? cfg.bg : 'transparent',
                          cursor: 'pointer',
                          transition: 'background .1s',
                          borderLeft: isActive ? `3px solid ${cfg.color}` : '3px solid transparent',
                        }}
                      >
                        {/* Ícone tipo */}
                        <div style={{
                          width: 32, height: 32, borderRadius: 7, flexShrink: 0,
                          background: isActive ? '#fff' : cfg.bg,
                          border: `1px solid ${cfg.border}`,
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontSize: 15,
                        }}>
                          {cfg.icon}
                        </div>

                        {/* Texto */}
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontSize: 13, fontWeight: 600, color: '#111827', marginBottom: 1 }}>
                            {result.title}
                          </div>
                          <div style={{ fontSize: 12, color: '#6b7280' }}>
                            {result.subtitle}
                          </div>
                        </div>

                        {/* Meta / status */}
                        <span style={{
                          fontSize: 10, padding: '2px 8px', borderRadius: 4,
                          background: statusColor + '18', color: statusColor,
                          fontWeight: 700, flexShrink: 0, textTransform: 'capitalize',
                        }}>
                          {result.meta}
                        </span>

                        {/* Seta de navegação */}
                        {isActive && (
                          <span style={{ fontSize: 14, color: cfg.color, flexShrink: 0 }}>→</span>
                        )}
                      </div>
                    )
                  })}
                </div>
              )
            })
          )}
        </div>

        {/* Footer com dicas */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 16,
          padding: '8px 16px',
          borderTop: '1px solid #f3f4f6',
          background: '#f9fafb',
        }}>
          <span style={{ fontSize: 11, color: '#9ca3af', display: 'flex', alignItems: 'center', gap: 4 }}>
            <kbd style={{ padding: '1px 5px', borderRadius: 3, background: '#e5e7eb', border: '1px solid #d1d5db', fontSize: 10, fontFamily: 'monospace' }}>↑↓</kbd>
            navegar
          </span>
          <span style={{ fontSize: 11, color: '#9ca3af', display: 'flex', alignItems: 'center', gap: 4 }}>
            <kbd style={{ padding: '1px 5px', borderRadius: 3, background: '#e5e7eb', border: '1px solid #d1d5db', fontSize: 10, fontFamily: 'monospace' }}>↵</kbd>
            selecionar
          </span>
          <span style={{ fontSize: 11, color: '#9ca3af', display: 'flex', alignItems: 'center', gap: 4 }}>
            <kbd style={{ padding: '1px 5px', borderRadius: 3, background: '#e5e7eb', border: '1px solid #d1d5db', fontSize: 10, fontFamily: 'monospace' }}>Esc</kbd>
            fechar
          </span>
          {totalResults > 0 && (
            <span style={{ marginLeft: 'auto', fontSize: 11, color: '#9ca3af' }}>
              {totalResults} resultado{totalResults !== 1 ? 's' : ''}
            </span>
          )}
        </div>
      </div>
    </>
  )
}

// ─── Hook de atalho de teclado para o GlobalSearch ────────────────────────────

export function useGlobalSearchShortcut(openSearch: () => void) {
  useKeyboardShortcut(['Meta+k', 'Control+k'], openSearch, { preventDefault: true })
}
