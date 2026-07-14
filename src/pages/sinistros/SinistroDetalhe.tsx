import React, { useState } from 'react'
import { useParams, useNavigate, useLocation } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { Sidebar } from '../../components/layout/Sidebar'
import { Topbar, type Crumb } from '../../components/layout/Topbar'
import { Icon } from '../../components/ui/Icon'
import { useSinistro, useDocumentosBySinistro, useEventosBySinistro } from '../../hooks/queries'
import { sinistrosKeys } from '../../hooks/queries/useSinistros'
import { sinistrosService } from '../../services/sinistros.service'
import { fmtBRL, fmtDate } from '../../utils/format'
import type { StatusSinistro, StatusDocumento } from '../../types/Sinistro'
import { IfCan } from '../../components/auth'
import { useToast } from '../../components/ToastProvider'
import { useAuth } from '../../contexts/AuthContext'
import { useAuditLog } from '../../stores/auditoria.store'
// Fase 7 — Workbench de Regulação
import { TimelineEditor } from '../../components/regulacao/TimelineEditor'
import { CalculoIndenizacaoCard } from '../../components/regulacao/CalculoIndenizacaoCard'
import { ParecerEditor } from '../../components/regulacao/ParecerEditor'
import { AlcadaCard } from '../../components/regulacao/AlcadaCard'
import { useRegulacaoStore } from '../../stores/regulacao.store'

const STATUS_SIN: Record<StatusSinistro, { label: string; cls: string }> = {
  aviso:     { label: 'Em Aviso',    cls: 'badge--blue'  },
  regulacao: { label: 'Em Regulação',cls: 'badge--amber' },
  aprovado:  { label: 'Aprovado',    cls: 'badge--sage'  },
  pago:      { label: 'Pago',        cls: 'badge--navy'  },
  negado:    { label: 'Negado',      cls: 'badge--terra' },
  reaberto:  { label: 'Reaberto',    cls: 'badge--amber' },
}

const STATUS_DOC: Record<StatusDocumento, { label: string; cls: string }> = {
  recebido: { label: 'Recebido', cls: 'badge--sage'  },
  pendente: { label: 'Pendente', cls: 'badge--amber' },
  rejeitado:{ label: 'Rejeitado',cls: 'badge--terra' },
}

const TIPO_EVT_LABEL: Record<string, string> = {
  aviso: 'Aviso', vistoria: 'Vistoria', documentacao: 'Documentação',
  analise: 'Análise', aprovacao: 'Aprovação', negacao: 'Negação',
  pagamento: 'Pagamento', recurso: 'Recurso', encerramento: 'Encerramento',
}

// ─── Modal genérico ───────────────────────────────────────────────────────────

function Modal({ title, onClose, children }: {
  title: string; onClose: () => void; children: React.ReactNode
}) {
  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 2000,
      background: 'rgba(0,0,0,0.4)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
    }}>
      <div style={{
        background: '#fff', borderRadius: 16, padding: '1.5rem',
        width: 440, maxWidth: '90vw', boxShadow: '0 24px 64px rgba(0,0,0,0.18)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
          <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>{title}</h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af' }}>
            <Icon name="x" size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}

// ─── Componente principal ─────────────────────────────────────────────────────

export default function SinistroDetalhe() {
  const { id = '' } = useParams<{ id: string }>()
  const navigate     = useNavigate()
  const location     = useLocation()
  const queryClient  = useQueryClient()
  const toast        = useToast()
  const { user }     = useAuth()
  const audit        = useAuditLog()

  const fromState = location.state as { fromApolice?: string; fromApoliceNumero?: string } | null

  const { data: sinistro, isLoading, isError } = useSinistro(id)
  const { data: documentos = [] } = useDocumentosBySinistro(id)
  const { data: eventos   = [] } = useEventosBySinistro(id)

  // Fase 7 — aba ativa
  type SinTab = 'visao' | 'regulacao'
  const [sinTab, setSinTab] = useState<SinTab>('visao')
  const isBackoffice = user?.role === 'backoffice' || user?.role === 'admin'
  const calculo = useRegulacaoStore(s => s.calculos.find(c => c.sinistroId === id))

  // Modais
  const [modal, setModal]         = useState<'aprovar' | 'pagar' | 'negar' | null>(null)
  const [valorPagar, setValorPagar] = useState('')
  const [motivoNegar, setMotivoNegar] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const closeModal = () => { setModal(null); setValorPagar(''); setMotivoNegar('') }

  const invalidate = async () => {
    await queryClient.invalidateQueries({ queryKey: sinistrosKeys.all })
  }

  async function doAprovar() {
    setIsSubmitting(true)
    try {
      await sinistrosService.aprovarSinistro(id)
      await invalidate()
      audit.log(user!.id, user!.name, user!.role, 'sinistro.aprovar', 'Sinistro',
        `Sinistro ${sinistro?.numero}`, 'Aprovado para pagamento', id)
      toast.success('Sinistro aprovado para pagamento!')
      closeModal()
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : 'Erro ao aprovar sinistro')
    } finally { setIsSubmitting(false) }
  }

  async function doPagar() {
    const valor = parseFloat(valorPagar.replace(/[^0-9,.]/g, '').replace(',', '.'))
    if (!valor || valor <= 0) { toast.error('Informe um valor válido'); return }
    setIsSubmitting(true)
    try {
      await sinistrosService.pagarSinistro(id, valor)
      await invalidate()
      audit.log(user!.id, user!.name, user!.role, 'sinistro.pagar', 'Sinistro',
        `Sinistro ${sinistro?.numero}`, `Valor pago: ${fmtBRL(valor)}`, id)
      toast.success(`Pagamento de ${fmtBRL(valor)} autorizado!`)
      closeModal()
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : 'Erro ao registrar pagamento')
    } finally { setIsSubmitting(false) }
  }

  async function doNegar() {
    if (!motivoNegar.trim()) { toast.error('Motivo de negação obrigatório'); return }
    setIsSubmitting(true)
    try {
      await sinistrosService.negarSinistro(id, motivoNegar)
      await invalidate()
      audit.log(user!.id, user!.name, user!.role, 'sinistro.negar', 'Sinistro',
        `Sinistro ${sinistro?.numero}`, `Motivo: ${motivoNegar}`, id)
      toast.success('Sinistro negado.')
      closeModal()
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : 'Erro ao negar sinistro')
    } finally { setIsSubmitting(false) }
  }

  // Breadcrumbs
  const crumbs: Crumb[] = fromState?.fromApolice
    ? [
        { label: 'Apólices',        to: '/apolices' },
        { label: `Apólice ${fromState.fromApoliceNumero ?? ''}`, to: `/apolices/${fromState.fromApolice}/sinistros` },
        { label: 'Sinistros',       to: `/apolices/${fromState.fromApolice}/sinistros` },
        { label: sinistro ? `${sinistro.numero}` : 'Detalhe' },
      ]
    : [
        { label: 'Sinistros', to: '/sinistros' },
        { label: sinistro ? sinistro.numero : 'Detalhe' },
      ]

  if (isLoading) return (
    <div className="app">
      <Sidebar />
      <div className="content">
        <Topbar crumbs={crumbs} />
        <div className="tab-content">
          <div className="skeleton skeleton--title" style={{ maxWidth: 300 }} />
          {[1,2,3].map(i => <div key={i} className="skeleton skeleton--kpi" />)}
        </div>
      </div>
    </div>
  )

  if (isError || !sinistro) return (
    <div className="app">
      <Sidebar />
      <div className="content">
        <Topbar crumbs={[{ label: 'Sinistros', to: '/sinistros' }, { label: 'Não encontrado' }]} />
        <div className="tab-content">
          <div className="empty-state">
            <div className="empty-state__icon">🔍</div>
            <div className="empty-state__title">Sinistro não encontrado</div>
            <button className="btn btn--ghost btn--sm" style={{ marginTop: 16 }} onClick={() => navigate('/sinistros')}>
              ← Voltar para Sinistros
            </button>
          </div>
        </div>
      </div>
    </div>
  )

  const st = STATUS_SIN[sinistro.status]
  const recebidos = documentos.filter(d => d.status === 'recebido').length
  const pendentes = documentos.filter(d => d.status === 'pendente').length
  const podeAprovar = ['aviso', 'regulacao', 'reaberto'].includes(sinistro.status)
  const podePagar   = sinistro.status === 'aprovado'
  const podeNegar   = ['aviso', 'regulacao', 'reaberto'].includes(sinistro.status)

  return (
    <div className="app">
      <Sidebar />
      <div className="content">
        <Topbar
          crumbs={crumbs}
          actions={
            <>
              {fromState?.fromApolice && (
                <button className="btn btn--ghost btn--sm"
                  onClick={() => navigate(`/apolices/${fromState.fromApolice}/sinistros`)}>
                  ← Ver Apólice
                </button>
              )}
              <IfCan perm="sinistro.aprovar">
                <button
                  className="btn btn--primary btn--sm"
                  disabled={!podeAprovar}
                  style={{ opacity: podeAprovar ? 1 : 0.4 }}
                  onClick={() => podeAprovar && setModal('aprovar')}
                >
                  Aprovar Sinistro
                </button>
              </IfCan>
              <IfCan perm="sinistro.negar">
                <button
                  className="btn btn--ghost btn--sm"
                  style={{ borderColor: podeNegar ? '#ef4444' : undefined, color: podeNegar ? '#ef4444' : undefined, opacity: podeNegar ? 1 : 0.4 }}
                  disabled={!podeNegar}
                  onClick={() => podeNegar && setModal('negar')}
                >
                  Negar
                </button>
              </IfCan>
              <IfCan perm="sinistro.pagar">
                <button
                  className="btn btn--accent btn--sm"
                  style={{ opacity: podePagar ? 1 : 0.4 }}
                  disabled={!podePagar}
                  onClick={() => podePagar && setModal('pagar')}
                >
                  Pagar Indenização
                </button>
              </IfCan>
            </>
          }
        />

        <div className="detail-layout">
          {/* Header */}
          <div className="detail-header">
            <div className="detail-header__top">
              <div className="detail-header__title-group">
                <div className="detail-header__eyebrow">{sinistro.tipoOcorrencia}</div>
                <div className="detail-header__title">
                  Sinistro {sinistro.numero}
                  <span className={`badge ${st.cls}`} style={{ marginLeft: 12, fontSize: 12, verticalAlign: 'middle' }}>
                    <span className="badge__dot" /> {st.label}
                  </span>
                </div>
                <div className="detail-header__subtitle">
                  {sinistro.seguradoNome} · Apólice{' '}
                  <a href={`/apolices/${sinistro.apoliceId}`}
                    onClick={e => { e.preventDefault(); navigate(`/apolices/${sinistro.apoliceId}/sinistros`) }}>
                    {sinistro.apoliceNumero}
                  </a>
                </div>
              </div>
            </div>

            {/* KPIs */}
            <div className="detail-kpis" style={{ gridTemplateColumns: 'repeat(4, 1fr)', paddingBottom: 20 }}>
              <div className="kpi">
                <div className="kpi__label">Valor Reserva</div>
                <div className="kpi__value num-tab" style={{ fontSize: 18 }}>
                  <span className="cur">R$</span>{(sinistro.valorReserva / 1000).toFixed(0)}k
                </div>
                <div className="kpi__foot">reserva técnica</div>
              </div>
              <div className="kpi">
                <div className="kpi__label">Valor Pago</div>
                <div className="kpi__value num-tab" style={{ fontSize: 18, color: sinistro.valorPago > 0 ? 'var(--emerald-600)' : undefined }}>
                  {sinistro.valorPago > 0 ? <><span className="cur">R$</span>{(sinistro.valorPago / 1000).toFixed(0)}k</> : '—'}
                </div>
                <div className="kpi__foot">indenização</div>
              </div>
              <div className="kpi">
                <div className="kpi__label">Franquia</div>
                <div className="kpi__value num-tab" style={{ fontSize: 18 }}>
                  <span className="cur">R$</span>{(sinistro.franquiaAplicada / 1000).toFixed(0)}k
                </div>
                <div className="kpi__foot">aplicada</div>
              </div>
              <div className="kpi">
                <div className="kpi__label">Documentos</div>
                <div className="kpi__value num-tab" style={{ fontSize: 18 }}>
                  {recebidos}<span style={{ fontSize: 13, color: 'var(--text-tertiary)', fontWeight: 400 }}>/{documentos.length}</span>
                </div>
                <div className="kpi__foot" style={{ color: pendentes > 0 ? 'var(--coral-600)' : undefined }}>
                  {pendentes > 0 ? `${pendentes} pendente(s)` : 'todos recebidos'}
                </div>
              </div>
            </div>
          </div>

          {/* Tabs (Fase 7) */}
          <div style={{ display: 'flex', gap: 0, borderBottom: '2px solid #e5e7eb', marginBottom: 0, paddingLeft: 24 }}>
            {([['visao', 'Visão Geral'], ['regulacao', 'Timeline de Regulação']] as [SinTab, string][]).map(([t, label]) => (
              <button
                key={t}
                onClick={() => setSinTab(t)}
                style={{
                  padding: '10px 18px',
                  fontSize: 13,
                  fontWeight: sinTab === t ? 700 : 500,
                  color: sinTab === t ? 'var(--stg-navy)' : '#6b7280',
                  background: 'none',
                  border: 'none',
                  borderBottom: sinTab === t ? '2px solid var(--stg-navy)' : '2px solid transparent',
                  cursor: 'pointer',
                  marginBottom: -2,
                }}
              >
                {label}
                {t === 'regulacao' && isBackoffice && (
                  <span style={{ marginLeft: 6, background: 'var(--stg-navy)', color: '#fff', borderRadius: 999, padding: '1px 7px', fontSize: 10, fontWeight: 700 }}>
                    WORKBENCH
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* Conteúdo scrollável */}
          <div className="tab-content">

            {/* ── ABA: Timeline de Regulação (Fase 7) ── */}
            {sinTab === 'regulacao' && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 20, alignItems: 'start' }}>
                {/* Esquerda: Timeline */}
                <TimelineEditor sinistroId={id} isBackoffice={isBackoffice} />

                {/* Direita: painéis backoffice */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  <CalculoIndenizacaoCard
                    sinistroId={id}
                    lmiApolice={sinistro?.valorReserva ?? 0}
                    isBackoffice={isBackoffice}
                  />
                  <ParecerEditor sinistroId={id} isBackoffice={isBackoffice} />
                  <AlcadaCard
                    sinistroId={id}
                    valorIndenizacao={calculo?.valorIndenizacaoFinal ?? null}
                    isBackoffice={isBackoffice}
                  />
                </div>
              </div>
            )}

            {/* ── ABA: Visão Geral (original) ── */}
            {sinTab === 'visao' && (
            <div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
              <div className="kpi" style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 12, padding: 24 }}>
                <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 16, color: 'var(--stg-navy-900)' }}>Dados do Sinistro</div>
                {[
                  ['Aviso',      fmtDate(sinistro.dataAviso)],
                  ['Ocorrência', fmtDate(sinistro.dataOcorrencia)],
                  ['Local',      sinistro.localOcorrencia ?? '—'],
                  ['Regulador',  sinistro.reguladorNome ?? '—'],
                ].map(([l, v]) => (
                  <div key={l} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid var(--border-light, var(--border))', fontSize: 13 }}>
                    <span style={{ color: 'var(--text-secondary)' }}>{l}</span>
                    <span style={{ fontWeight: 600, maxWidth: '60%', textAlign: 'right' }}>{v}</span>
                  </div>
                ))}
                {sinistro.observacoes && (
                  <div style={{ marginTop: 12, padding: 12, background: 'var(--stg-navy-50)', borderRadius: 8, fontSize: 12.5, color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                    {sinistro.observacoes}
                  </div>
                )}
              </div>

              {/* Documentos */}
              <div className="kpi" style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 12, padding: 24 }}>
                <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 16, color: 'var(--stg-navy-900)' }}>
                  Documentação ({documentos.length})
                </div>
                {documentos.map(doc => {
                  const ds = STATUS_DOC[doc.status]
                  return (
                    <div key={doc.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 0', borderBottom: '1px solid var(--border-light, var(--border))' }}>
                      <div>
                        <div style={{ fontSize: 12.5, fontWeight: 600 }}>{doc.tipo}</div>
                        <div style={{ fontSize: 11.5, color: 'var(--text-tertiary)' }}>{doc.nome}</div>
                      </div>
                      <span className={`badge ${ds.cls}`}>{ds.label}</span>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Timeline */}
            <div>
              <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--stg-navy-900)', marginBottom: 16 }}>
                Histórico de Regulação
              </div>
              {eventos.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-state__icon">📋</div>
                  <div className="empty-state__title">Nenhum evento registrado</div>
                </div>
              ) : (
                <div className="timeline">
                  {eventos.map((evt, idx) => (
                    <div key={evt.id} className="timeline__item">
                      <div className="timeline__line">
                        <div className={`timeline__dot timeline__dot--${
                          evt.tipo === 'aviso' ? 'emissao' :
                          evt.tipo === 'pagamento' ? 'pagamento' :
                          evt.tipo === 'aprovacao' ? 'emissao' :
                          evt.tipo === 'negacao' ? 'sinistro' : 'endosso'
                        }`} />
                        {idx < eventos.length - 1 && <div className="timeline__connector" />}
                      </div>
                      <div className="timeline__body">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                          <div>
                            <div className="timeline__title">{evt.titulo}</div>
                            <div className="timeline__desc">{evt.descricao}</div>
                            <div className="timeline__meta">
                              {fmtDate(evt.data)} · {evt.responsavelNome}
                              {evt.internal && <span style={{ marginLeft: 6, fontSize: 10, background: 'var(--stg-navy-100)', color: 'var(--stg-navy-700)', padding: '1px 5px', borderRadius: 4 }}>interno</span>}
                            </div>
                          </div>
                          <span className="badge badge--gray" style={{ flexShrink: 0, marginLeft: 12 }}>
                            {TIPO_EVT_LABEL[evt.tipo] ?? evt.tipo}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            </div>
            )} {/* fim sinTab === 'visao' */}
          </div>
        </div>
      </div>

      {/* ── Modais ──────────────────────────────────────────────────────────────── */}

      {modal === 'aprovar' && (
        <Modal title="Aprovar Sinistro" onClose={closeModal}>
          <p style={{ margin: '0 0 16px', fontSize: 13, color: '#6b7280' }}>
            Confirma a aprovação do sinistro <strong>{sinistro.numero}</strong> para pagamento?<br />
            Reserva técnica: <strong>{fmtBRL(sinistro.valorReserva)}</strong>
          </p>
          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
            <button className="btn btn--ghost btn--sm" onClick={closeModal} disabled={isSubmitting}>Cancelar</button>
            <button className="btn btn--primary btn--sm" onClick={doAprovar} disabled={isSubmitting}>
              {isSubmitting ? 'Aprovando…' : 'Confirmar Aprovação'}
            </button>
          </div>
        </Modal>
      )}

      {modal === 'pagar' && (
        <Modal title="Autorizar Pagamento" onClose={closeModal}>
          <p style={{ margin: '0 0 8px', fontSize: 13, color: '#6b7280' }}>
            Informe o valor final da indenização. Reserva: <strong>{fmtBRL(sinistro.valorReserva)}</strong>
          </p>
          <input
            className="input"
            type="text"
            placeholder="Ex: 57000"
            value={valorPagar}
            onChange={e => setValorPagar(e.target.value)}
            style={{ width: '100%', marginBottom: 16 }}
          />
          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
            <button className="btn btn--ghost btn--sm" onClick={closeModal} disabled={isSubmitting}>Cancelar</button>
            <button className="btn btn--accent btn--sm" onClick={doPagar} disabled={isSubmitting}>
              {isSubmitting ? 'Registrando…' : 'Autorizar Pagamento'}
            </button>
          </div>
        </Modal>
      )}

      {modal === 'negar' && (
        <Modal title="Negar Sinistro" onClose={closeModal}>
          <p style={{ margin: '0 0 8px', fontSize: 13, color: '#6b7280' }}>
            Informe o motivo da negação (obrigatório).
          </p>
          <textarea
            className="input"
            placeholder="Ex: Sinistro causado por dolo comprovado, não coberto pela apólice…"
            value={motivoNegar}
            onChange={e => setMotivoNegar(e.target.value)}
            rows={4}
            style={{ width: '100%', resize: 'vertical', marginBottom: 16 }}
          />
          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
            <button className="btn btn--ghost btn--sm" onClick={closeModal} disabled={isSubmitting}>Cancelar</button>
            <button
              className="btn btn--sm"
              style={{ background: '#ef4444', color: '#fff', border: 'none', cursor: 'pointer', borderRadius: 6, padding: '6px 14px', fontSize: 13 }}
              disabled={isSubmitting || !motivoNegar.trim()}
              onClick={doNegar}
            >
              {isSubmitting ? 'Negando…' : 'Confirmar Negação'}
            </button>
          </div>
        </Modal>
      )}
    </div>
  )
}
