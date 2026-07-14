import React from 'react'
import { Outlet, NavLink, useParams, useNavigate, Navigate } from 'react-router-dom'
import { Sidebar } from '../../components/layout/Sidebar'
import { Topbar } from '../../components/layout/Topbar'
import { useApolice, useSinistrosByApolice } from '../../hooks/queries'
import { fmtBRL, fmtDate, vigenciaPct, diasRestantes } from '../../utils/format'
import { IfCan } from '../../components/auth'

// ─── Status badge ─────────────────────────────────────────────────────────────
const STATUS_MAP: Record<string, { label: string; cls: string }> = {
  ativa:      { label: 'Ativa',      cls: 'badge--sage'  },
  cancelada:  { label: 'Cancelada',  cls: 'badge--terra' },
  vencida:    { label: 'Vencida',    cls: 'badge--amber' },
  renovada:   { label: 'Renovada',   cls: 'badge--navy'  },
  suspensa:   { label: 'Suspensa',   cls: 'badge--gray'  },
}

export default function ApoliceLayout() {
  const { id = '' } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { data: apolice, isLoading, isError } = useApolice(id)
  const { data: sinistros = [] } = useSinistrosByApolice(id)

  if (isLoading) return (
    <div className="app">
      <Sidebar />
      <div className="content">
        <Topbar crumbs={[{ label: 'Apólices', to: '/apolices' }, { label: 'Carregando…' }]} />
        <div className="tab-content">
          <div className="skeleton skeleton--title" style={{ maxWidth: 300 }} />
          {[1,2,3].map(i => <div key={i} className="skeleton skeleton--kpi" />)}
        </div>
      </div>
    </div>
  )

  if (isError || !apolice) return (
    <div className="app">
      <Sidebar />
      <div className="content">
        <Topbar crumbs={[{ label: 'Apólices', to: '/apolices' }, { label: 'Não encontrada' }]} />
        <div className="tab-content">
          <div className="empty-state">
            <div className="empty-state__icon">🔍</div>
            <div className="empty-state__title">Apólice não encontrada</div>
            <div className="empty-state__sub">O código informado não existe ou você não tem acesso.</div>
            <button className="btn btn--ghost btn--sm" style={{ marginTop: 16 }} onClick={() => navigate('/apolices')}>
              ← Voltar para Apólices
            </button>
          </div>
        </div>
      </div>
    </div>
  )

  const pct = vigenciaPct(apolice.vigenciaInicio, apolice.vigenciaFim)
  const dias = diasRestantes(apolice.vigenciaFim)
  const status = STATUS_MAP[apolice.status] ?? { label: apolice.status, cls: 'badge--gray' }

  const crumbs = [
    { label: 'Apólices', to: '/apolices' },
    { label: `Apólice ${apolice.numero}` },
  ]

  const tabs = [
    { to: 'visao-geral', label: 'Visão Geral' },
    { to: 'coberturas',  label: 'Coberturas' },
    { to: 'parcelas',    label: 'Parcelas', badge: `${apolice.numeroParcelas}` },
    { to: 'endossos',    label: 'Endossos' },
    { to: 'sinistros',   label: 'Sinistros', badge: sinistros.length > 0 ? String(sinistros.length) : undefined },
    { to: 'documentos',  label: 'Documentos' },
    { to: 'historico',   label: 'Histórico' },
  ]

  return (
    <div className="app">
      <Sidebar />
      <div className="content">
        <Topbar crumbs={crumbs} actions={
          <>
            <IfCan perm="endosso.solicitar">
              <button className="btn btn--ghost btn--sm">Endossar</button>
            </IfCan>
            <IfCan perm="apolice.cancelar">
              <button className="btn btn--destructive btn--sm">Cancelar</button>
            </IfCan>
            <button className="btn btn--primary btn--sm">↓ PDF</button>
          </>
        } />

        {/* ── Header fixo ─────────────────────────────────────────────── */}
        <div className="detail-header">
          <div className="detail-header__top">
            <div className="detail-header__title-group">
              <div className="detail-header__eyebrow">
                {apolice.produtoNome}
              </div>
              <div className="detail-header__title">
                Apólice {apolice.numero}
                <span className={`badge ${status.cls}`} style={{ marginLeft: 12, fontSize: 12, verticalAlign: 'middle' }}>
                  <span className="badge__dot" /> {status.label}
                </span>
              </div>
              <div className="detail-header__subtitle">
                Segurado:{' '}
                <a href={`/segurados/${apolice.seguradoId}/dados`}
                  onClick={e => { e.preventDefault(); navigate(`/segurados/${apolice.seguradoId}/dados`) }}>
                  {apolice.seguradoNome}
                </a>
                {' '}· Corretor: {apolice.corretorNome}
              </div>
            </div>
          </div>

          {/* Vigência */}
          <div className="vigencia-bar">
            <div className="vigencia-bar__labels">
              <span>{fmtDate(apolice.vigenciaInicio)}</span>
              <span className="vigencia-bar__pct">{pct}% transcorrido · {dias} dias restantes</span>
              <span>{fmtDate(apolice.vigenciaFim)}</span>
            </div>
            <div className="progress">
              <div className="progress__fill"
                style={{
                  width: `${pct}%`,
                  background: pct > 90 ? 'var(--coral-500)' : pct > 70 ? 'var(--amber-500)' : 'var(--stg-navy-800)',
                }} />
            </div>
          </div>

          {/* KPIs */}
          <div className="detail-kpis">
            <div className="kpi">
              <div className="kpi__label">Prêmio Total</div>
              <div className="kpi__value num-tab" style={{ fontSize: 18 }}>
                <span className="cur">R$</span>{(apolice.premioTotal / 1000).toFixed(1)}k
              </div>
              <div className="kpi__foot">{apolice.numeroParcelas}x {fmtBRL(apolice.premioTotal / apolice.numeroParcelas)}</div>
            </div>
            <div className="kpi">
              <div className="kpi__label">LMI</div>
              <div className="kpi__value num-tab" style={{ fontSize: 18 }}>
                <span className="cur">R$</span>{(apolice.lmi / 1_000_000).toFixed(1)}M
              </div>
              <div className="kpi__foot">LMG: {fmtBRL(apolice.lmg)}</div>
            </div>
            <div className="kpi">
              <div className="kpi__label">Sinistros</div>
              <div className="kpi__value num-tab" style={{ fontSize: 18, color: sinistros.length > 0 ? 'var(--coral-600)' : undefined }}>
                {sinistros.length}
              </div>
              <div className="kpi__foot">nesta apólice</div>
            </div>
            <div className="kpi">
              <div className="kpi__label">Próx. Vencimento</div>
              <div className="kpi__value" style={{ fontSize: 16, fontWeight: 700 }}>
                {dias === 0 ? 'Vencida' : `${dias}d`}
              </div>
              <div className="kpi__foot">{fmtDate(apolice.vigenciaFim)}</div>
            </div>
          </div>

          {/* Tab nav */}
          <nav className="tab-nav">
            {tabs.map(t => (
              <NavLink
                key={t.to}
                to={t.to}
                className={({ isActive }) => `tab-nav__item${isActive ? ' is-active' : ''}`}
              >
                {t.label}
                {t.badge && <span className="tab-nav__badge">{t.badge}</span>}
              </NavLink>
            ))}
          </nav>
        </div>

        {/* ── Conteúdo da aba ─────────────────────────────────────────── */}
        <Outlet context={{ apolice }} />
      </div>
    </div>
  )
}
