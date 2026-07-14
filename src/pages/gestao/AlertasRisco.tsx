// ─── AlertasRisco — Detecção de Padrões / Anti-Fraude (Fase 7) ────────────────
import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { Topbar } from '../../components/layout/Topbar'
import { useAuth } from '../../contexts/AuthContext'
import { RequireRole } from '../../components/auth/RequireRole'
import {
  rodarDeteccoes,
  listAlertas,
  marcarEmAnalise,
  descartar,
  confirmar,
} from '../../services/alertas.service'
import type { Alerta } from '../../types/Alerta'
import { TIPO_ALERTA_LABELS, SEVERIDADE_COLORS } from '../../types/Alerta'

const SEVERIDADE_ORDER: Alerta['severidade'][] = ['critica', 'alta', 'media', 'baixa']

const SEVERIDADE_BG: Record<Alerta['severidade'], string> = {
  critica: '#fef2f2',
  alta:    '#fff7ed',
  media:   '#fffbeb',
  baixa:   '#f9fafb',
}

const STATUS_LABELS: Record<Alerta['status'], string> = {
  ativo:       '🔵 Ativo',
  em_analise:  '🟡 Em análise',
  descartado:  '⚫ Descartado',
  confirmado:  '🔴 Confirmado',
}

function getAuthUserId(): string {
  try {
    const raw = localStorage.getItem('stg-auth')
    if (!raw) return 'usr-004'
    return JSON.parse(raw)?.state?.user?.id ?? 'usr-004'
  } catch { return 'usr-004' }
}

// ─── Modal simples ────────────────────────────────────────────────────────────
function ModalOverlay({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 2000,
      background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center',
    }}>
      <div style={{
        background: '#fff', borderRadius: 12, padding: '1.5rem',
        width: 480, maxWidth: '90vw', boxShadow: '0 24px 64px rgba(0,0,0,0.18)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
          <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>{title}</h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af', fontSize: 18 }}>×</button>
        </div>
        {children}
      </div>
    </div>
  )
}

// ─── Row da tabela de alertas ─────────────────────────────────────────────────
function AlertaRow({ alerta, onAction }: { alerta: Alerta; onAction: () => void }) {
  const [expanded, setExpanded] = useState(false)
  const [modalDescarte, setModalDescarte] = useState(false)
  const [modalConfirmar, setModalConfirmar] = useState(false)
  const [motivoDescarte, setMotivoDescarte] = useState('')
  const [obsConfirmar, setObsConfirmar] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const sevColor = SEVERIDADE_COLORS[alerta.severidade]
  const sevBg = SEVERIDADE_BG[alerta.severidade]
  const rotaDestino = alerta.entidadeTipo === 'sinistro'
    ? `/sinistros/${alerta.entidadeId}`
    : `/gestao/subscricao/${alerta.entidadeId}`

  async function handleInvestigar() {
    setLoading(true)
    try {
      marcarEmAnalise(alerta.id, getAuthUserId())
      onAction()
    } finally { setLoading(false) }
  }

  async function handleDescartar() {
    if (!motivoDescarte.trim()) return
    setLoading(true)
    try {
      descartar(alerta.id, motivoDescarte)
      setModalDescarte(false)
      setMotivoDescarte('')
      onAction()
    } finally { setLoading(false) }
  }

  async function handleConfirmar() {
    if (!obsConfirmar.trim()) return
    setLoading(true)
    try {
      await confirmar(alerta.id, obsConfirmar, getAuthUserId())
      setModalConfirmar(false)
      setObsConfirmar('')
      onAction()
    } finally { setLoading(false) }
  }

  return (
    <>
      <div style={{
        background: expanded ? sevBg : '#fff',
        border: '1px solid #e5e7eb',
        borderRadius: 8,
        marginBottom: 8,
        overflow: 'hidden',
        transition: 'background 0.15s',
      }}>
        {/* Linha principal */}
        <div
          style={{ padding: '12px 16px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}
          onClick={() => setExpanded(!expanded)}
        >
          {/* Severidade */}
          <span style={{
            padding: '3px 10px', borderRadius: 999, fontSize: 11, fontWeight: 800,
            background: sevColor, color: '#fff', flexShrink: 0,
          }}>
            {alerta.severidade.toUpperCase()}
          </span>

          {/* Tipo */}
          <span style={{ fontSize: 12, fontWeight: 700, color: '#374151', flexShrink: 0 }}>
            {TIPO_ALERTA_LABELS[alerta.tipo]}
          </span>

          {/* Entidade */}
          <span style={{ fontSize: 12, color: '#6b7280', flex: 1 }}>
            {alerta.entidadeLabel}
          </span>

          {/* Descrição */}
          <span style={{ fontSize: 12, color: '#374151', flex: 2 }}>
            {alerta.descricao}
          </span>

          {/* Detectado em */}
          <span style={{ fontSize: 11, color: '#9ca3af', flexShrink: 0 }}>
            {new Date(alerta.detectadoEm).toLocaleDateString('pt-BR')}
          </span>

          {/* Status */}
          <span style={{ fontSize: 11, color: '#374151', fontWeight: 600, flexShrink: 0 }}>
            {STATUS_LABELS[alerta.status]}
          </span>

          {/* Seta */}
          <span style={{ color: '#9ca3af', transform: expanded ? 'rotate(180deg)' : 'none', transition: '0.2s' }}>▾</span>
        </div>

        {/* Expandido: evidências + botões */}
        {expanded && (
          <div style={{ padding: '0 16px 16px', borderTop: '1px solid #f3f4f6' }}>
            {/* Evidências */}
            <div style={{ marginTop: 12, marginBottom: 14 }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: '#374151', marginBottom: 6 }}>📋 Evidências</div>
              <ul style={{ margin: 0, paddingLeft: 20 }}>
                {alerta.evidencias.map((ev, i) => (
                  <li key={i} style={{ fontSize: 12, color: '#374151', padding: '2px 0' }}>{ev}</li>
                ))}
              </ul>
            </div>

            {/* Observações (se tiver) */}
            {alerta.observacoes && (
              <div style={{ marginBottom: 12, fontSize: 12, color: '#6b7280', background: '#f9fafb', padding: '8px 12px', borderRadius: 6 }}>
                <strong>Obs:</strong> {alerta.observacoes}
              </div>
            )}

            {/* Botões de ação */}
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button
                onClick={e => { e.stopPropagation(); navigate(rotaDestino) }}
                style={{ padding: '6px 12px', borderRadius: 6, border: '1px solid #d1d5db', background: '#fff', color: '#374151', fontSize: 12, cursor: 'pointer', fontWeight: 600 }}
              >
                🔗 Ver entidade
              </button>

              {alerta.status === 'ativo' && (
                <button
                  onClick={e => { e.stopPropagation(); handleInvestigar() }}
                  disabled={loading}
                  style={{ padding: '6px 12px', borderRadius: 6, border: 'none', background: '#1d4ed8', color: '#fff', fontSize: 12, cursor: 'pointer', fontWeight: 600 }}
                >
                  🔍 Investigar
                </button>
              )}

              {(alerta.status === 'ativo' || alerta.status === 'em_analise') && (
                <>
                  <button
                    onClick={e => { e.stopPropagation(); setModalDescarte(true) }}
                    style={{ padding: '6px 12px', borderRadius: 6, border: '1px solid #d1d5db', background: '#fff', color: '#6b7280', fontSize: 12, cursor: 'pointer', fontWeight: 600 }}
                  >
                    ❌ Descartar
                  </button>
                  <button
                    onClick={e => { e.stopPropagation(); setModalConfirmar(true) }}
                    style={{ padding: '6px 12px', borderRadius: 6, border: 'none', background: '#dc2626', color: '#fff', fontSize: 12, cursor: 'pointer', fontWeight: 700 }}
                  >
                    ✅ Confirmar fraude
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Modal Descartar */}
      {modalDescarte && (
        <ModalOverlay title="Descartar alerta" onClose={() => setModalDescarte(false)}>
          <p style={{ fontSize: 13, color: '#6b7280', margin: '0 0 12px' }}>
            Informe o motivo pelo qual este alerta será descartado.
          </p>
          <textarea
            value={motivoDescarte}
            onChange={e => setMotivoDescarte(e.target.value)}
            placeholder="Ex: Verificado manualmente — falso positivo. Documentação confere..."
            rows={4}
            style={{ width: '100%', padding: '8px 10px', borderRadius: 6, border: '1px solid #d1d5db', fontSize: 13, resize: 'vertical', fontFamily: 'inherit', boxSizing: 'border-box' }}
          />
          <div style={{ display: 'flex', gap: 8, marginTop: 16, justifyContent: 'flex-end' }}>
            <button onClick={() => setModalDescarte(false)} style={{ padding: '7px 14px', borderRadius: 6, border: '1px solid #d1d5db', background: '#fff', color: '#374151', fontSize: 13, cursor: 'pointer' }}>Cancelar</button>
            <button
              onClick={handleDescartar}
              disabled={!motivoDescarte.trim() || loading}
              style={{ padding: '7px 14px', borderRadius: 6, border: 'none', background: '#374151', color: '#fff', fontSize: 13, cursor: 'pointer', fontWeight: 600, opacity: (!motivoDescarte.trim() || loading) ? 0.5 : 1 }}
            >
              Confirmar descarte
            </button>
          </div>
        </ModalOverlay>
      )}

      {/* Modal Confirmar Fraude */}
      {modalConfirmar && (
        <ModalOverlay title="⚠️ Confirmar suspeita de fraude" onClose={() => setModalConfirmar(false)}>
          <div style={{ marginBottom: 12, padding: '10px 14px', background: '#fef2f2', borderRadius: 6, border: '1px solid #fecaca' }}>
            <strong style={{ fontSize: 13, color: '#dc2626' }}>Atenção!</strong>
            <p style={{ margin: '4px 0 0', fontSize: 12, color: '#374151' }}>
              Esta ação irá registrar a confirmação de fraude, emitir alertas para o time de admin e registrar no log de auditoria.
            </p>
          </div>
          <textarea
            value={obsConfirmar}
            onChange={e => setObsConfirmar(e.target.value)}
            placeholder="Descreva as observações que confirmam a suspeita de fraude..."
            rows={4}
            style={{ width: '100%', padding: '8px 10px', borderRadius: 6, border: '1px solid #d1d5db', fontSize: 13, resize: 'vertical', fontFamily: 'inherit', boxSizing: 'border-box' }}
          />
          <div style={{ display: 'flex', gap: 8, marginTop: 16, justifyContent: 'flex-end' }}>
            <button onClick={() => setModalConfirmar(false)} style={{ padding: '7px 14px', borderRadius: 6, border: '1px solid #d1d5db', background: '#fff', color: '#374151', fontSize: 13, cursor: 'pointer' }}>Cancelar</button>
            <button
              onClick={handleConfirmar}
              disabled={!obsConfirmar.trim() || loading}
              style={{ padding: '7px 14px', borderRadius: 6, border: 'none', background: '#dc2626', color: '#fff', fontSize: 13, cursor: 'pointer', fontWeight: 700, opacity: (!obsConfirmar.trim() || loading) ? 0.5 : 1 }}
            >
              {loading ? 'Processando…' : '✅ Confirmar fraude'}
            </button>
          </div>
        </ModalOverlay>
      )}
    </>
  )
}

// ─── Página principal ─────────────────────────────────────────────────────────
export default function AlertasRisco() {
  const { user } = useAuth()
  const [alertas, setAlertas] = useState<Alerta[]>([])
  const [loading, setLoading] = useState(true)
  const ranDeteccoes = useRef(false)

  // Filtros
  const [filtroTipo, setFiltroTipo]         = useState<Alerta['tipo'] | ''>('')
  const [filtroSev, setFiltroSev]           = useState<Alerta['severidade'] | ''>('')
  const [filtroStatus, setFiltroStatus]     = useState<Alerta['status'] | ''>('')

  async function carregarAlertas() {
    setLoading(true)
    try {
      const a = listAlertas()
      setAlertas(a)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    // Guard sessionStorage — rodar detecções só uma vez por sessão
    const guardKey = 'stg-alertas-deteccoes-ran'
    if (!ranDeteccoes.current && !sessionStorage.getItem(guardKey)) {
      ranDeteccoes.current = true
      sessionStorage.setItem(guardKey, '1')
      rodarDeteccoes().then(() => carregarAlertas()).catch(() => carregarAlertas())
    } else {
      carregarAlertas()
    }
  }, [])

  const alertasFiltrados = alertas.filter(a => {
    if (filtroTipo && a.tipo !== filtroTipo) return false
    if (filtroSev && a.severidade !== filtroSev) return false
    if (filtroStatus && a.status !== filtroStatus) return false
    return true
  })

  // KPIs
  const totalAtivos   = alertas.filter(a => a.status === 'ativo' || a.status === 'em_analise').length
  const criticos      = alertas.filter(a => a.severidade === 'critica' && a.status === 'ativo').length
  const altos         = alertas.filter(a => a.severidade === 'alta' && a.status === 'ativo').length
  const emAnalise     = alertas.filter(a => a.status === 'em_analise').length

  const kpis = [
    { label: 'Alertas ativos', value: totalAtivos, color: '#1d4ed8', bg: '#eff6ff' },
    { label: 'Críticos',       value: criticos,    color: '#dc2626', bg: '#fef2f2' },
    { label: 'Altos',          value: altos,       color: '#d97706', bg: '#fffbeb' },
    { label: 'Em análise',     value: emAnalise,   color: '#7c3aed', bg: '#f5f3ff' },
  ]

  return (
    <RequireRole roles={['backoffice', 'admin']}>
      <div className="page">
        <Topbar
          crumbs={[
            { label: 'Gestão', to: '/gestao/relatorios' },
            { label: 'Alertas de Risco' },
          ]}
        />

        <div className="content">
          {/* Header */}
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 20 }}>
            <div>
              <h1 className="page__title" style={{ margin: 0 }}>Alertas de Risco</h1>
              <p style={{ margin: '4px 0 0', fontSize: 13, color: '#6b7280' }}>
                🔍 Detecção automática de padrões suspeitos com base nas operações registradas.
              </p>
            </div>
            <button
              onClick={() => {
                sessionStorage.removeItem('stg-alertas-deteccoes-ran')
                rodarDeteccoes().then(() => carregarAlertas())
              }}
              style={{ padding: '7px 14px', borderRadius: 6, border: '1px solid #d1d5db', background: '#fff', color: '#374151', fontSize: 12, cursor: 'pointer', fontWeight: 600 }}
            >
              🔄 Redetectar agora
            </button>
          </div>

          {/* KPIs */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginBottom: 24 }}>
            {kpis.map(k => (
              <div key={k.label} style={{
                background: k.bg, border: `1px solid ${k.color}22`, borderRadius: 10, padding: '16px 20px',
              }}>
                <div style={{ fontSize: 32, fontWeight: 800, color: k.color, lineHeight: 1 }}>{k.value}</div>
                <div style={{ fontSize: 12, color: k.color, marginTop: 4, fontWeight: 600 }}>{k.label}</div>
              </div>
            ))}
          </div>

          {/* Filtros */}
          <div style={{ display: 'flex', gap: 10, marginBottom: 16, flexWrap: 'wrap', alignItems: 'center' }}>
            <select
              value={filtroTipo}
              onChange={e => setFiltroTipo(e.target.value as Alerta['tipo'] | '')}
              style={{ padding: '6px 10px', borderRadius: 6, border: '1px solid #d1d5db', fontSize: 13, background: '#fff' }}
            >
              <option value="">Todos os tipos</option>
              {(Object.keys(TIPO_ALERTA_LABELS) as Alerta['tipo'][]).map(k => (
                <option key={k} value={k}>{TIPO_ALERTA_LABELS[k]}</option>
              ))}
            </select>

            <select
              value={filtroSev}
              onChange={e => setFiltroSev(e.target.value as Alerta['severidade'] | '')}
              style={{ padding: '6px 10px', borderRadius: 6, border: '1px solid #d1d5db', fontSize: 13, background: '#fff' }}
            >
              <option value="">Todas as severidades</option>
              {SEVERIDADE_ORDER.map(s => (
                <option key={s} value={s}>{s.toUpperCase()}</option>
              ))}
            </select>

            <select
              value={filtroStatus}
              onChange={e => setFiltroStatus(e.target.value as Alerta['status'] | '')}
              style={{ padding: '6px 10px', borderRadius: 6, border: '1px solid #d1d5db', fontSize: 13, background: '#fff' }}
            >
              <option value="">Todos os status</option>
              <option value="ativo">Ativo</option>
              <option value="em_analise">Em análise</option>
              <option value="descartado">Descartado</option>
              <option value="confirmado">Confirmado</option>
            </select>

            {(filtroTipo || filtroSev || filtroStatus) && (
              <button
                onClick={() => { setFiltroTipo(''); setFiltroSev(''); setFiltroStatus('') }}
                style={{ padding: '6px 12px', borderRadius: 6, border: '1px solid #d1d5db', background: '#fff', color: '#6b7280', fontSize: 13, cursor: 'pointer' }}
              >
                Limpar
              </button>
            )}

            <span style={{ marginLeft: 'auto', fontSize: 13, color: '#6b7280' }}>
              {alertasFiltrados.length} alerta{alertasFiltrados.length !== 1 ? 's' : ''}
            </span>
          </div>

          {/* Lista de alertas */}
          {loading ? (
            <div style={{ textAlign: 'center', padding: '40px', color: '#9ca3af', fontSize: 13 }}>
              Executando detecções…
            </div>
          ) : alertasFiltrados.length === 0 ? (
            <div style={{
              background: '#fff', borderRadius: 10, border: '1px solid #e5e7eb',
              padding: '40px', textAlign: 'center', color: '#9ca3af', fontSize: 13,
            }}>
              {alertas.length === 0
                ? '✅ Nenhum alerta detectado com os dados atuais.'
                : 'Nenhum alerta corresponde aos filtros selecionados.'}
            </div>
          ) : (
            <div>
              {alertasFiltrados.map(a => (
                <AlertaRow key={a.id} alerta={a} onAction={carregarAlertas} />
              ))}
            </div>
          )}
        </div>
      </div>
    </RequireRole>
  )
}
