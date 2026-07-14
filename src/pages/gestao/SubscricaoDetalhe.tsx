// ─── SubscricaoDetalhe — Workbench completo do Subscritor (Fase 7) ────────────
import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { Topbar } from '../../components/layout/Topbar'
import { useCotacao } from '../../hooks/queries/useCotacoes'
import { cotacoesKeys } from '../../hooks/queries/useCotacoes'
import { useToast } from '../../components/ToastProvider'
import { useAuth } from '../../contexts/AuthContext'
import { ScoreCard } from '../../components/subscricao/ScoreCard'
import { RegrasCard } from '../../components/subscricao/RegrasCard'
import { HistoricoSeguradoCard } from '../../components/subscricao/HistoricoSeguradoCard'
import { HistoricoCorretorCard } from '../../components/subscricao/HistoricoCorretorCard'
import { CotacoesSimilaresCard } from '../../components/subscricao/CotacoesSimilaresCard'
import { PainelDecisao } from '../../components/subscricao/PainelDecisao'
import type { ScoreRisco, RegraAplicada } from '../../types/Subscricao'
import type { CotacaoSimilar } from '../../types/Sinistralidade'
import {
  calcularScore,
  avaliarRegras,
  getCotacoesSimilares,
} from '../../services/subscricao.service'
import { listSlaItems } from '../../services/sla.service'
import { fmtBRL, fmtDate } from '../../utils/format'

const TABS = ['analise', 'documentos', 'conversa', 'historico'] as const
type Tab = typeof TABS[number]

const TAB_LABELS: Record<Tab, string> = {
  analise:    'Análise técnica',
  documentos: 'Documentos',
  conversa:   'Conversa',
  historico:  'Histórico',
}

const STATUS_MAP: Record<string, { cls: string; label: string }> = {
  rascunho:       { cls: 'badge--slate',  label: 'Rascunho' },
  em_subscricao:  { cls: 'badge--amber',  label: 'Em subscrição' },
  aprovada:       { cls: 'badge--sage',   label: 'Aprovada' },
  recusada:       { cls: 'badge--coral',  label: 'Recusada' },
  emitida:        { cls: 'badge--navy',   label: 'Emitida' },
}

function SlaIndicator({ cotacaoId }: { cotacaoId: string }) {
  const [slaInfo, setSlaInfo] = useState<{ horasCorridas: number; slaEmHoras: number; status: string } | null>(null)

  useEffect(() => {
    listSlaItems().then(items => {
      const item = items.find(i => i.entidadeId === cotacaoId)
      if (item) setSlaInfo({ horasCorridas: item.horasCorridas, slaEmHoras: item.slaEmHoras, status: item.status })
    }).catch(() => {})
  }, [cotacaoId])

  if (!slaInfo) return null

  const pct = Math.min((slaInfo.horasCorridas / slaInfo.slaEmHoras) * 100, 100)
  const color = slaInfo.status === 'estourado' ? '#dc2626' : slaInfo.status === 'aproximando' ? '#d97706' : '#16a34a'
  const dias = Math.floor(slaInfo.horasCorridas / 24)
  const horas = Math.round(slaInfo.horasCorridas % 24)

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <div style={{
        width: 80, height: 6, background: '#e5e7eb', borderRadius: 3, overflow: 'hidden',
      }}>
        <div style={{ width: `${pct}%`, height: '100%', background: color, borderRadius: 3 }} />
      </div>
      <span style={{ fontSize: 12, color, fontWeight: 600 }}>
        SLA {dias > 0 ? `${dias}d ` : ''}{horas}h / {slaInfo.slaEmHoras}h
      </span>
    </div>
  )
}

export default function SubscricaoDetalhe() {
  const { id } = useParams<{ id: string }>()
  const queryClient = useQueryClient()
  const toast = useToast()
  const { user } = useAuth()

  const [tab, setTab] = useState<Tab>('analise')
  const [score, setScore] = useState<ScoreRisco | null>(null)
  const [regras, setRegras] = useState<RegraAplicada[] | null>(null)
  const [similares, setSimilares] = useState<CotacaoSimilar[]>([])
  const [loadingAnalise, setLoadingAnalise] = useState(true)

  const { data: cotacao, isLoading, isError } = useCotacao(id!)

  const isBackoffice = user?.role === 'backoffice' || user?.role === 'admin'

  useEffect(() => {
    if (!id) return
    setLoadingAnalise(true)
    Promise.all([
      calcularScore(id),
      avaliarRegras(id),
      getCotacoesSimilares(id, 5),
    ]).then(([sc, rg, sim]) => {
      setScore(sc)
      setRegras(rg)
      setSimilares(sim)
    }).catch(console.error).finally(() => setLoadingAnalise(false))
  }, [id])

  function handleDecisao() {
    queryClient.invalidateQueries({ queryKey: cotacoesKeys.all })
    toast({ type: 'success', title: 'Decisão registrada', message: 'A cotação foi atualizada com sucesso.' })
  }

  if (isLoading) {
    return (
      <div className="page">
        <div className="content" style={{ padding: '3rem', textAlign: 'center', color: '#9ca3af' }}>
          Carregando workbench…
        </div>
      </div>
    )
  }

  if (isError || !cotacao) {
    return (
      <div className="page">
        <div className="content" style={{ padding: '3rem' }}>Cotação não encontrada.</div>
      </div>
    )
  }

  const st = STATUS_MAP[cotacao.status] ?? { cls: 'badge--slate', label: cotacao.status }
  const dw = cotacao.dadosWizard
  const blockers = (regras ?? []).filter(r => r.severidade === 'blocker' && !r.passou)

  return (
    <div className="page">
      <Topbar
        crumbs={[
          { label: 'Gestão', to: '/gestao/relatorios' },
          { label: 'Fila de subscrição', to: '/gestao/subscricao' },
          { label: cotacao.numero },
        ]}
      />

      <div className="content">
        {/* ── Header ── */}
        <header style={{ marginBottom: 20 }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                <h1 className="page__title" style={{ margin: 0 }}>
                  Cotação {cotacao.numero}
                </h1>
                <span className={`badge ${st.cls}`}>
                  <span className="badge__dot" /> {st.label}
                </span>
                {blockers.length > 0 && (
                  <span style={{
                    background: '#fef2f2', color: '#dc2626', border: '1px solid #fca5a5',
                    borderRadius: 999, padding: '2px 10px', fontSize: 12, fontWeight: 700,
                  }}>
                    🚫 {blockers.length} blocker{blockers.length > 1 ? 's' : ''}
                  </span>
                )}
              </div>
              <div style={{ marginTop: 6, display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
                <span style={{ fontSize: 13, color: '#6b7280' }}>
                  {cotacao.seguradoNome} · {cotacao.produtoNome}
                </span>
                <span style={{ fontSize: 12, color: '#9ca3af' }}>
                  Corretor: {cotacao.corretorId}
                </span>
                <SlaIndicator cotacaoId={id!} />
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
              <Link
                to={`/segurados/${cotacao.seguradoId}/dados`}
                style={{ fontSize: 12, color: 'var(--stg-navy)', textDecoration: 'none', padding: '6px 12px', border: '1px solid #d1d5db', borderRadius: 6, background: '#fff' }}
              >
                Ver segurado →
              </Link>
              <Link
                to={`/cotacoes/${cotacao.id}`}
                style={{ fontSize: 12, color: 'var(--stg-navy)', textDecoration: 'none', padding: '6px 12px', border: '1px solid #d1d5db', borderRadius: 6, background: '#fff' }}
              >
                Ver cotação →
              </Link>
            </div>
          </div>
        </header>

        {/* ── Tabs ── */}
        <nav style={{ display: 'flex', gap: 0, borderBottom: '2px solid #e5e7eb', marginBottom: 24 }}>
          {TABS.map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              style={{
                padding: '10px 18px',
                fontSize: 13,
                fontWeight: tab === t ? 700 : 500,
                color: tab === t ? 'var(--stg-navy)' : '#6b7280',
                background: 'none',
                border: 'none',
                borderBottom: tab === t ? '2px solid var(--stg-navy)' : '2px solid transparent',
                cursor: 'pointer',
                marginBottom: -2,
                transition: 'all 0.15s',
              }}
            >
              {TAB_LABELS[t]}
            </button>
          ))}
        </nav>

        {/* ── Tab: Análise técnica ── */}
        {tab === 'analise' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 20, alignItems: 'start' }}>

            {/* Coluna esquerda — análise */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

              {/* Score de risco */}
              {loadingAnalise ? (
                <div style={{ background: '#fff', borderRadius: 8, padding: 20, border: '1px solid #e5e7eb', color: '#9ca3af', fontSize: 13 }}>
                  Calculando score de risco…
                </div>
              ) : score ? (
                <ScoreCard score={score} onRecalcular={async () => {
                  const sc = await calcularScore(id!)
                  setScore(sc)
                }} />
              ) : null}

              {/* Regras aplicadas */}
              {regras && <RegrasCard regras={regras} />}

              {/* Grid: Histórico segurado + corretor */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <HistoricoSeguradoCard seguradoId={cotacao.seguradoId} />
                <HistoricoCorretorCard corretorId={cotacao.corretorId} />
              </div>

              {/* Dados do risco (accordion) */}
              <DadosRiscoAccordion dw={dw} premioEstimado={cotacao.premioEstimado} />

              {/* Cotações similares */}
              <CotacoesSimilaresCard similares={similares} />
            </div>

            {/* Coluna direita — decisão + info */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {/* Painel de decisão */}
              {isBackoffice && cotacao.status === 'em_subscricao' ? (
                <PainelDecisao
                  cotacaoId={id!}
                  regras={regras ?? []}
                  score={score}
                  onDecisao={handleDecisao}
                />
              ) : (
                <div style={{ background: '#fff', borderRadius: 8, padding: 16, border: '1px solid #e5e7eb' }}>
                  <h3 style={{ margin: '0 0 10px', fontSize: 14, fontWeight: 700, color: 'var(--stg-navy)' }}>
                    Painel de Decisão
                  </h3>
                  <p style={{ fontSize: 13, color: '#9ca3af', margin: 0, textAlign: 'center', padding: '16px 0' }}>
                    {!isBackoffice
                      ? 'Visualização somente para backoffice.'
                      : `Cotação já foi ${st.label.toLowerCase()}.`}
                  </p>
                </div>
              )}

              {/* SLA Card */}
              <SlaCard cotacaoId={id!} />

              {/* Metadados */}
              <div style={{ background: '#fff', borderRadius: 8, padding: 14, border: '1px solid #e5e7eb' }}>
                <h4 style={{ margin: '0 0 10px', fontSize: 13, fontWeight: 700, color: '#374151' }}>Metadados</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 5, fontSize: 12, color: '#6b7280' }}>
                  <div>Criada: {fmtDate(cotacao.criadoEm)}</div>
                  <div>Atualizada: {fmtDate(cotacao.atualizadoEm)}</div>
                  <div>Corretor ID: {cotacao.corretorId}</div>
                  {cotacao.premioEstimado && <div>Prêmio: {fmtBRL(cotacao.premioEstimado)}</div>}
                </div>
              </div>

              {/* Ações rápidas */}
              <div style={{ background: '#fff', borderRadius: 8, padding: 14, border: '1px solid #e5e7eb' }}>
                <h4 style={{ margin: '0 0 10px', fontSize: 13, fontWeight: 700, color: '#374151' }}>🎯 Ações rápidas</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {[
                    { label: 'Ver cotação completa', to: `/cotacoes/${cotacao.id}` },
                    { label: 'Ficha do segurado', to: `/segurados/${cotacao.seguradoId}/dados` },
                    { label: 'Central de SLA', to: '/gestao/sla' },
                    { label: 'Fila de subscrição', to: '/gestao/subscricao' },
                  ].map(l => (
                    <Link
                      key={l.to}
                      to={l.to}
                      style={{ fontSize: 12, color: 'var(--stg-navy)', textDecoration: 'none', padding: '4px 0' }}
                    >
                      → {l.label}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── Tab: Documentos ── */}
        {tab === 'documentos' && (
          <DocumentosPanel
            contexto="cotacao"
            entidadeId={id!}
            isBackoffice={isBackoffice}
          />
        )}

        {/* ── Tab: Conversa ── */}
        {tab === 'conversa' && (
          <ChatPanel
            contexto="cotacao"
            entidadeId={id!}
            titulo={`Conversa — ${cotacao.numero}`}
          />
        )}

        {/* ── Tab: Histórico ── */}
        {tab === 'historico' && (
          <HistoricoDecisoes cotacaoId={id!} />
        )}
      </div>
    </div>
  )
}

// ─── Sub-componente: Dados do Risco (Accordion) ───────────────────────────────
function DadosRiscoAccordion({ dw, premioEstimado }: {
  dw: Record<string, unknown>
  premioEstimado?: number | null
}) {
  const [open, setOpen] = useState(false)

  const rows: [string, string][] = [
    ['Prêmio estimado',  premioEstimado ? fmtBRL(premioEstimado) : '—'],
    ['Vigência início',  dw.vigenciaInicio ? fmtDate(String(dw.vigenciaInicio)) : '—'],
    ['Vigência fim',     dw.vigenciaFim    ? fmtDate(String(dw.vigenciaFim))    : '—'],
    ['LMI solicitado',   dw.lmiSolicitado  ? fmtBRL(Number(dw.lmiSolicitado))  : '—'],
    ['Parcelas',         dw.numeroParcelas  ? String(dw.numeroParcelas) : '—'],
    ['Tipo operação',    String(dw.tipoOperacao ?? '—')],
    ['Mercadoria',       String(dw.descricaoMercadoria ?? '—')],
  ]

  const coberturas = Array.isArray(dw.coberturasSelecionadas) ? dw.coberturasSelecionadas as string[] : []

  return (
    <div style={{ background: '#fff', borderRadius: 8, border: '1px solid #e5e7eb', overflow: 'hidden' }}>
      <button
        onClick={() => setOpen(!open)}
        style={{
          width: '100%', padding: '14px 18px',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          background: 'none', border: 'none', cursor: 'pointer',
          fontSize: 14, fontWeight: 700, color: 'var(--stg-navy)',
        }}
      >
        <span>📋 Dados do risco (wizard)</span>
        <span style={{ transform: open ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }}>▾</span>
      </button>
      {open && (
        <div style={{ padding: '0 18px 18px', borderTop: '1px solid #f3f4f6' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px 20px', fontSize: 13, marginTop: 14 }}>
            {rows.map(([k, v]) => (
              <div key={k}>
                <div style={{ color: '#9ca3af', fontSize: 11, marginBottom: 2 }}>{k}</div>
                <div style={{ fontWeight: 500 }}>{v}</div>
              </div>
            ))}
          </div>
          {coberturas.length > 0 && (
            <div style={{ marginTop: 14 }}>
              <div style={{ color: '#9ca3af', fontSize: 11, marginBottom: 6 }}>Coberturas selecionadas</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {coberturas.map(cob => (
                  <span key={cob} className="badge badge--slate" style={{ fontSize: 11 }}>{cob}</span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

// ─── Sub-componente: SLA Card ─────────────────────────────────────────────────
function SlaCard({ cotacaoId }: { cotacaoId: string }) {
  const [sla, setSla] = useState<{ horasCorridas: number; slaEmHoras: number; status: string } | null>(null)

  useEffect(() => {
    listSlaItems().then(items => {
      const item = items.find(i => i.entidadeId === cotacaoId)
      if (item) setSla({ horasCorridas: item.horasCorridas, slaEmHoras: item.slaEmHoras, status: item.status })
    }).catch(() => {})
  }, [cotacaoId])

  if (!sla) return null

  const pct = Math.min((sla.horasCorridas / sla.slaEmHoras) * 100, 100)
  const color = sla.status === 'estourado' ? '#dc2626' : sla.status === 'aproximando' ? '#d97706' : '#16a34a'
  const dias = Math.floor(sla.horasCorridas / 24)
  const horas = Math.round(sla.horasCorridas % 24)
  const statusLabel = sla.status === 'estourado' ? '🔴 Estourado' : sla.status === 'aproximando' ? '🟡 Aproximando' : '🟢 Ok'

  return (
    <div style={{ background: '#fff', borderRadius: 8, padding: 14, border: '1px solid #e5e7eb' }}>
      <h4 style={{ margin: '0 0 10px', fontSize: 13, fontWeight: 700, color: '#374151' }}>🕐 SLA</h4>
      <div style={{ fontSize: 12, color: '#6b7280', marginBottom: 6 }}>
        Parada há: {dias > 0 ? `${dias}d ` : ''}{horas}h de {sla.slaEmHoras}h
      </div>
      <div style={{ width: '100%', height: 6, background: '#e5e7eb', borderRadius: 3, overflow: 'hidden', marginBottom: 6 }}>
        <div style={{ width: `${pct}%`, height: '100%', background: color, borderRadius: 3 }} />
      </div>
      <div style={{ fontSize: 12, fontWeight: 700, color }}>
        {statusLabel}
      </div>
    </div>
  )
}

// ─── Sub-componente: Histórico de Decisões ────────────────────────────────────
function HistoricoDecisoes({ cotacaoId }: { cotacaoId: string }) {
  const [registros, setRegistros] = useState<import('../../types/Subscricao').RegistroDecisao[]>([])

  useEffect(() => {
    import('../../stores/decisoes.store').then(({ useDecisoesStore }) => {
      const r = useDecisoesStore.getState().listByCotacao(cotacaoId)
      setRegistros(r)
    })
  }, [cotacaoId])

  if (registros.length === 0) {
    return (
      <div style={{ background: '#fff', borderRadius: 8, padding: 32, border: '1px solid #e5e7eb', textAlign: 'center', color: '#9ca3af' }}>
        Nenhuma decisão registrada para esta cotação.
      </div>
    )
  }

  const decisaoLabel = (d: import('../../types/Subscricao').DecisaoSubscricao): string => {
    switch (d.tipo) {
      case 'aceitar': return '✅ Aceitar como cotado'
      case 'aceitar_com_agravo': return `⚠️ Aceitar com agravo de ${d.percentualAgravo}%`
      case 'ajustar_franquia': return `🔧 Ajustar franquia para ${fmtBRL(d.novaFranquia)}`
      case 'solicitar_complemento': return `📄 Solicitar ${d.documentos.length} documento(s)`
      case 'encaminhar_supervisor': return '👥 Encaminhar ao supervisor'
      case 'recusar': return '❌ Recusar'
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <h3 style={{ margin: 0, fontSize: 14, fontWeight: 700, color: 'var(--stg-navy)' }}>
        Histórico de decisões ({registros.length})
      </h3>
      {registros.map(r => (
        <div key={r.id} style={{ background: '#fff', borderRadius: 8, padding: 16, border: '1px solid #e5e7eb' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
            <span style={{ fontSize: 14, fontWeight: 600, color: '#374151' }}>
              {decisaoLabel(r.decisao)}
            </span>
            <span style={{ fontSize: 12, color: '#9ca3af' }}>
              {fmtDate(r.decididoEm)}
            </span>
          </div>
          <div style={{ display: 'flex', gap: 16, fontSize: 12, color: '#6b7280' }}>
            <span>Por: {r.decididoPorNome ?? r.decididoPor}</span>
            {r.scoreNoMomento !== undefined && (
              <span>Score: {r.scoreNoMomento}/100</span>
            )}
            {r.valorEnvolvido && <span>Valor: {fmtBRL(r.valorEnvolvido)}</span>}
          </div>
          {r.decisao.tipo === 'recusar' && r.decisao.motivo && (
            <div style={{ marginTop: 8, fontSize: 12, color: '#374151', background: '#fef2f2', padding: '6px 10px', borderRadius: 6 }}>
              Motivo: {r.decisao.motivo}
            </div>
          )}
          {r.decisao.tipo === 'aceitar_com_agravo' && r.decisao.justificativa && (
            <div style={{ marginTop: 8, fontSize: 12, color: '#374151', background: '#fffbeb', padding: '6px 10px', borderRadius: 6 }}>
              Justificativa: {r.decisao.justificativa}
            </div>
          )}
        </div>
      ))}
    </div>
  )
}
