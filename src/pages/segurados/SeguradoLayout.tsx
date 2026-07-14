import React from 'react'
import { Outlet, NavLink, useParams, useNavigate, Navigate } from 'react-router-dom'
import { Sidebar } from '../../components/layout/Sidebar'
import { Topbar } from '../../components/layout/Topbar'
import { useSegurado, useApolicesBySegurado, useSinistrosBySegurado } from '../../hooks/queries'

// Definição das abas
const TABS = [
  { path: 'dados',          label: 'Dados',          icon: '👤' },
  { path: 'apolices',       label: 'Apólices',       icon: '📋' },
  { path: 'sinistros',      label: 'Sinistros',      icon: '⚠️' },
  { path: 'financeiro',     label: 'Financeiro',     icon: '💳' },
  { path: 'relacionamento', label: 'Relacionamento', icon: '🤝' },
]

export default function SeguradoLayout() {
  const { id = '' } = useParams<{ id: string }>()
  const navigate = useNavigate()

  const { data: segurado, isLoading, isError } = useSegurado(id)
  const { data: apolices = [] }  = useApolicesBySegurado(id)
  const { data: sinistros = [] } = useSinistrosBySegurado(id)

  if (isLoading) return (
    <div className="app">
      <Sidebar />
      <div className="content">
        <Topbar crumbs={[{ label: 'Clientes' }, { label: 'Segurados', to: '/segurados' }, { label: 'Carregando…' }]} />
        <div className="tab-content">
          <div className="skeleton skeleton--title" style={{ maxWidth: 280 }} />
          {[1, 2, 3].map(i => <div key={i} className="skeleton skeleton--kpi" />)}
        </div>
      </div>
    </div>
  )

  if (isError || !segurado) return (
    <div className="app">
      <Sidebar />
      <div className="content">
        <Topbar crumbs={[{ label: 'Clientes' }, { label: 'Segurados', to: '/segurados' }, { label: 'Não encontrado' }]} />
        <div className="tab-content">
          <div className="empty-state">
            <div className="empty-state__icon">🔍</div>
            <div className="empty-state__title">Segurado não encontrado</div>
            <div className="empty-state__desc">O código informado não existe ou você não tem acesso.</div>
            <button className="btn btn--ghost btn--sm" style={{ marginTop: 16 }} onClick={() => navigate('/segurados')}>
              ← Voltar para Segurados
            </button>
          </div>
        </div>
      </div>
    </div>
  )

  const nomeExibido  = segurado.nomeFantasia ?? segurado.nome
  const sinAbertos   = sinistros.filter(s => s.status === 'aviso' || s.status === 'regulacao').length
  const apolicesAtivas = apolices.filter(a => a.status === 'ativa').length
  const contatoPrincipal = segurado.contatos.find(c => c.principal) ?? segurado.contatos[0]

  const crumbs = [
    { label: 'Clientes' },
    { label: 'Segurados', to: '/segurados' },
    { label: nomeExibido },
  ]

  return (
    <div className="app">
      <Sidebar />
      <div className="content">
        <Topbar
          crumbs={crumbs}
          actions={
            <button
              className="btn btn--ghost btn--sm"
              onClick={() => navigate('/segurados')}
            >
              ← Lista de Segurados
            </button>
          }
        />

        <div className="detail-layout">
          {/* ── Header fixo ─────────────────────────────────────────── */}
          <div className="detail-header">
            <div className="detail-header__top">
              <div className="detail-header__title-group">
                {/* Eyebrow: tipo de pessoa */}
                <div className="detail-header__eyebrow">
                  {segurado.tipo === 'PJ' ? '🏢 Pessoa Jurídica' : '👤 Pessoa Física'}
                  {' · '}
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11 }}>
                    {segurado.documento}
                  </span>
                </div>

                {/* Título: nome + status badge */}
                <div className="detail-header__title">
                  {nomeExibido}
                  <span
                    className={`badge ${segurado.ativo ? 'badge--sage' : 'badge--gray'}`}
                    style={{ marginLeft: 12, fontSize: 12, verticalAlign: 'middle' }}
                  >
                    <span className="badge__dot" />
                    {segurado.ativo ? 'Ativo' : 'Inativo'}
                  </span>
                </div>

                {/* Subtítulo: localização + contato principal */}
                <div className="detail-header__subtitle">
                  {segurado.endereco.cidade} / {segurado.endereco.uf}
                  {contatoPrincipal && (
                    <>
                      {' · '}
                      {contatoPrincipal.valor}
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* ── KPIs ─────────────────────────────────────────────── */}
            <div className="detail-kpis" style={{ paddingBottom: 20 }}>
              <div className="kpi">
                <div className="kpi__label">Apólices Ativas</div>
                <div className="kpi__value num-tab">
                  {apolicesAtivas}
                  <span style={{ fontSize: 13, color: 'var(--text-tertiary)', fontWeight: 400 }}>
                    /{apolices.length}
                  </span>
                </div>
                <div className="kpi__foot">total de apólices</div>
              </div>

              <div className="kpi">
                <div className="kpi__label">Sinistros Abertos</div>
                <div className="kpi__value num-tab" style={{ color: sinAbertos > 0 ? 'var(--coral-600)' : undefined }}>
                  {sinAbertos}
                </div>
                <div className="kpi__foot">{sinistros.length} total histórico</div>
              </div>

              <div className="kpi">
                <div className="kpi__label">Prêmio Ativo</div>
                <div className="kpi__value num-tab" style={{ fontSize: 18 }}>
                  <span className="cur">R$</span>
                  {(apolices
                    .filter(a => a.status === 'ativa')
                    .reduce((s, a) => s + a.premioTotal, 0) / 1000
                  ).toFixed(0)}k
                </div>
                <div className="kpi__foot">em vigor</div>
              </div>

              <div className="kpi">
                <div className="kpi__label">LTV Estimado</div>
                <div className="kpi__value num-tab" style={{ fontSize: 18, color: 'var(--stg-sage-700)' }}>
                  <span className="cur">R$</span>
                  {(apolices.reduce((s, a) => s + a.premioTotal, 0) / 1000).toFixed(0)}k
                </div>
                <div className="kpi__foot">total prêmios histórico</div>
              </div>
            </div>

            {/* ── Tab navigation ───────────────────────────────────── */}
            <nav className="tab-nav" aria-label="Abas do segurado">
              {TABS.map(tab => {
                // Calcular badges dinâmicos
                let badge: number | null = null
                if (tab.path === 'apolices')  badge = apolices.length      || null
                if (tab.path === 'sinistros')  badge = sinistros.length     || null
                if (tab.path === 'sinistros' && sinAbertos > 0) badge = sinAbertos

                return (
                  <NavLink
                    key={tab.path}
                    to={tab.path}
                    className={({ isActive }) =>
                      `tab-nav__item${isActive ? ' is-active' : ''}`
                    }
                  >
                    <span style={{ marginRight: 4 }}>{tab.icon}</span>
                    {tab.label}
                    {badge !== null && (
                      <span className="tab-nav__badge" style={{
                        background: tab.path === 'sinistros' && sinAbertos > 0
                          ? 'var(--coral-600)'
                          : undefined,
                      }}>
                        {badge}
                      </span>
                    )}
                  </NavLink>
                )
              })}
            </nav>
          </div>

          {/* ── Outlet: conteúdo da aba ──────────────────────────── */}
          <Outlet context={{ segurado }} />
        </div>
      </div>
    </div>
  )
}
