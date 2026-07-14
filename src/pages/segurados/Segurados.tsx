import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Sidebar } from '../../components/layout/Sidebar'
import { Topbar } from '../../components/layout/Topbar'
import { useSegurados } from '../../hooks/queries'
import type { Segurado } from '../../types/Segurado'
import { IfCan } from '../../components/auth'

const TIPO_LABEL: Record<Segurado['tipo'], string> = {
  PF: 'Pessoa Física',
  PJ: 'Pessoa Jurídica',
}

const TIPO_SHORT: Record<Segurado['tipo'], string> = {
  PF: 'PF',
  PJ: 'PJ',
}

export default function Segurados() {
  const navigate = useNavigate()
  const [search, setSearch]   = useState('')
  const [tipo, setTipo]       = useState<'PF' | 'PJ' | ''>('')
  const [apenasAtivos, setApenasAtivos] = useState(true)

  const { data: segurados = [], isLoading } = useSegurados({
    search:   search.trim() || undefined,
    tipo:     tipo || undefined,
    ativo:    apenasAtivos ? true : undefined,
  })

  const pf = segurados.filter(s => s.tipo === 'PF').length
  const pj = segurados.filter(s => s.tipo === 'PJ').length

  return (
    <div className="app">
      <Sidebar />
      <div className="content">
        <Topbar
          crumbs={[{ label: 'Clientes' }, { label: 'Segurados' }]}
          actions={
            <IfCan perm="segurado.criar">
              <button
                className="btn btn--primary btn--sm"
                onClick={() => navigate('/segurados/novo')}
              >
                + Novo Segurado
              </button>
            </IfCan>
          }
        />

        <div style={{ padding: '24px 32px' }}>
          {/* ── Totalizadores ───────────────────────────────── */}
          <div style={{ display: 'flex', gap: 16, marginBottom: 24 }}>
            {[
              { label: 'Total',           value: segurados.length, color: 'var(--stg-navy-700)' },
              { label: 'Pessoa Jurídica', value: pj,               color: 'var(--stg-sage-700)' },
              { label: 'Pessoa Física',   value: pf,               color: 'var(--stg-amber-700)' },
            ].map(({ label, value, color }) => (
              <div key={label} style={{
                background: 'var(--surface)',
                border: '1px solid var(--border)',
                borderRadius: 10,
                padding: '14px 20px',
                minWidth: 120,
              }}>
                <div style={{ fontSize: 11, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 4 }}>{label}</div>
                <div style={{ fontSize: 24, fontWeight: 700, color }}>{value}</div>
              </div>
            ))}
          </div>

          {/* ── Filtros ─────────────────────────────────────── */}
          <div style={{
            display: 'flex', gap: 12, alignItems: 'center',
            marginBottom: 20,
            padding: '14px 18px',
            background: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: 10,
            flexWrap: 'wrap',
          }}>
            {/* Campo de busca */}
            <div style={{ position: 'relative', flex: '1 1 260px', minWidth: 220 }}>
              <span style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', fontSize: 14, color: 'var(--text-tertiary)' }}>🔍</span>
              <input
                type="text"
                placeholder="Buscar por nome, CNPJ ou CPF…"
                value={search}
                onChange={e => setSearch(e.target.value)}
                style={{
                  width: '100%',
                  paddingLeft: 30,
                  paddingRight: 12,
                  height: 36,
                  border: '1px solid var(--border)',
                  borderRadius: 7,
                  fontSize: 13,
                  outline: 'none',
                  background: 'var(--bg)',
                  color: 'var(--text-primary)',
                }}
              />
            </div>

            {/* Tipo PF/PJ */}
            <div style={{ display: 'flex', gap: 1, borderRadius: 7, overflow: 'hidden', border: '1px solid var(--border)' }}>
              {(['', 'PJ', 'PF'] as const).map(t => (
                <button
                  key={t}
                  onClick={() => setTipo(t)}
                  style={{
                    padding: '6px 14px',
                    fontSize: 12.5,
                    fontWeight: 600,
                    border: 'none',
                    cursor: 'pointer',
                    background: tipo === t ? 'var(--stg-navy-700)' : 'var(--bg)',
                    color:      tipo === t ? '#fff' : 'var(--text-secondary)',
                    transition: 'all 0.15s',
                  }}
                >
                  {t === '' ? 'Todos' : t}
                </button>
              ))}
            </div>

            {/* Toggle ativos */}
            <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'var(--text-secondary)', cursor: 'pointer', userSelect: 'none' }}>
              <input
                type="checkbox"
                checked={apenasAtivos}
                onChange={e => setApenasAtivos(e.target.checked)}
                style={{ width: 14, height: 14 }}
              />
              Apenas ativos
            </label>

            {/* Limpar filtros */}
            {(search || tipo || !apenasAtivos) && (
              <button
                className="btn btn--ghost btn--sm"
                onClick={() => { setSearch(''); setTipo(''); setApenasAtivos(true) }}
                style={{ fontSize: 12 }}
              >
                Limpar filtros
              </button>
            )}
          </div>

          {/* ── Tabela ──────────────────────────────────────── */}
          <div style={{
            background: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: 12,
            overflow: 'hidden',
          }}>
            {isLoading ? (
              <div style={{ padding: 32 }}>
                {[1,2,3,4,5].map(i => (
                  <div key={i} className="skeleton skeleton--row" style={{ height: 48, marginBottom: 8 }} />
                ))}
              </div>
            ) : segurados.length === 0 ? (
              <div className="empty-state" style={{ padding: 64 }}>
                <div className="empty-state__icon">👥</div>
                <div className="empty-state__title">Nenhum segurado encontrado</div>
                <div className="empty-state__desc">
                  {search ? `Nenhum resultado para "${search}"` : 'Tente ajustar os filtros'}
                </div>
              </div>
            ) : (
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid var(--border)', background: 'var(--bg)' }}>
                    {['Segurado', 'Tipo', 'Documento', 'Cidade / UF', 'Contato', 'Status', ''].map(h => (
                      <th key={h} style={{
                        padding: '10px 16px',
                        textAlign: 'left',
                        fontSize: 11,
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        letterSpacing: '0.05em',
                        color: 'var(--text-tertiary)',
                      }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {segurados.map(seg => {
                    const emailContato = seg.contatos.find(c => c.tipo === 'email')
                    const celContato   = seg.contatos.find(c => c.tipo === 'celular' || c.tipo === 'telefone')
                    const contatoPrincipal = seg.contatos.find(c => c.principal)

                    return (
                      <tr
                        key={seg.id}
                        onClick={() => navigate(`/segurados/${seg.id}/dados`)}
                        style={{
                          borderBottom: '1px solid var(--border)',
                          cursor: 'pointer',
                          transition: 'background 0.1s',
                        }}
                        onMouseEnter={e => (e.currentTarget.style.background = 'var(--bg)')}
                        onMouseLeave={e => (e.currentTarget.style.background = '')}
                      >
                        {/* Segurado */}
                        <td style={{ padding: '12px 16px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <div style={{
                              width: 34, height: 34, borderRadius: '50%',
                              background: seg.tipo === 'PJ' ? 'var(--stg-sage-100)' : 'var(--stg-amber-100)',
                              display: 'flex', alignItems: 'center', justifyContent: 'center',
                              fontSize: 14, flexShrink: 0,
                            }}>
                              {seg.tipo === 'PJ' ? '🏢' : '👤'}
                            </div>
                            <div>
                              <div style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--text-primary)' }}>
                                {seg.nomeFantasia ?? seg.nome}
                              </div>
                              {seg.nomeFantasia && (
                                <div style={{ fontSize: 11.5, color: 'var(--text-tertiary)' }}>{seg.nome}</div>
                              )}
                            </div>
                          </div>
                        </td>

                        {/* Tipo */}
                        <td style={{ padding: '12px 16px' }}>
                          <span className={`badge ${seg.tipo === 'PJ' ? 'badge--sage' : 'badge--amber'}`}>
                            {TIPO_SHORT[seg.tipo]}
                          </span>
                        </td>

                        {/* Documento */}
                        <td style={{ padding: '12px 16px', fontFamily: 'var(--font-mono)', fontSize: 12.5, color: 'var(--text-secondary)' }}>
                          {seg.documento}
                        </td>

                        {/* Cidade */}
                        <td style={{ padding: '12px 16px', fontSize: 12.5, color: 'var(--text-secondary)' }}>
                          {seg.endereco.cidade} / {seg.endereco.uf}
                        </td>

                        {/* Contato */}
                        <td style={{ padding: '12px 16px', fontSize: 12, color: 'var(--text-secondary)' }}>
                          {contatoPrincipal?.valor ?? emailContato?.valor ?? celContato?.valor ?? '—'}
                        </td>

                        {/* Status */}
                        <td style={{ padding: '12px 16px' }}>
                          <span className={`badge ${seg.ativo ? 'badge--sage' : 'badge--gray'}`}>
                            {seg.ativo ? 'Ativo' : 'Inativo'}
                          </span>
                        </td>

                        {/* Ação */}
                        <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                          <button
                            className="btn btn--ghost btn--sm"
                            onClick={e => { e.stopPropagation(); navigate(`/segurados/${seg.id}/dados`) }}
                            style={{ fontSize: 11 }}
                          >
                            Ver detalhes →
                          </button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            )}
          </div>

          {/* Rodapé */}
          {!isLoading && segurados.length > 0 && (
            <div style={{ marginTop: 12, fontSize: 12, color: 'var(--text-tertiary)', textAlign: 'right' }}>
              {segurados.length} segurado{segurados.length !== 1 ? 's' : ''} encontrado{segurados.length !== 1 ? 's' : ''}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
