// ─── AlcadaCard — Nível de alçada + decisão de regulação (Fase 7) ─────────────
import { useState } from 'react'
import { ALCADA_NIVEIS } from '../../types/Regulacao'
import { registrarDecisaoRegulacao } from '../../services/regulacao.service'
import { useToast } from '../../components/ToastProvider'

interface Props {
  sinistroId: string
  valorIndenizacao: number | null
  isBackoffice: boolean
  onDecisaoRegistrada?: () => void
}

type Acao = 'aprovar' | 'encaminhar' | 'negar' | null

function calcularAlcadaLocal(valor: number) {
  for (const nivel of ALCADA_NIVEIS) {
    if (valor <= nivel.ate) return nivel
  }
  return ALCADA_NIVEIS[ALCADA_NIVEIS.length - 1]
}

const fmtBRL = (v: number) =>
  v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

export function AlcadaCard({ sinistroId, valorIndenizacao, isBackoffice, onDecisaoRegistrada }: Props) {
  const { toast } = useToast()
  const [acaoAberta, setAcaoAberta] = useState<Acao>(null)
  const [loading, setLoading] = useState(false)

  // ── Encaminhar ──
  const [motivoEnc, setMotivoEnc] = useState('')
  const [supervisorIdEnc, setSupervisorIdEnc] = useState('usr-004')

  // ── Negar ──
  const [motivoNeg, setMotivoNeg] = useState('')
  const [motivoInternoNeg, setMotivoInternoNeg] = useState('')

  const getAuthUserId = () => {
    try {
      const raw = localStorage.getItem('stg-auth')
      if (!raw) return 'usr-004'
      return JSON.parse(raw)?.state?.user?.id ?? 'usr-004'
    } catch {
      return 'usr-004'
    }
  }

  if (valorIndenizacao === null) {
    return (
      <section style={{ background: 'var(--bg-surface)', borderRadius: 8, border: '1px solid var(--border-color, #e5e7eb)', padding: 20 }}>
        <h3 style={{ margin: '0 0 12px', fontSize: 14, fontWeight: 700, color: 'var(--stg-navy)', display: 'flex', alignItems: 'center', gap: 8 }}>
          <span>⚖️</span> Alçada
        </h3>
        <p style={{ fontSize: 13, color: '#6b7280', margin: 0 }}>
          Calcule a indenização primeiro para determinar a alçada aplicável.
        </p>
      </section>
    )
  }

  const alcada = calcularAlcadaLocal(valorIndenizacao)
  const podeAprovarSozinho = alcada.nivel === 'subscritor'

  const NIVEL_COLORS: Record<string, { bg: string; text: string; border: string }> = {
    subscritor: { bg: '#f0fdf4', text: '#166534', border: '#bbf7d0' },
    supervisor: { bg: '#fffbeb', text: '#92400e', border: '#fde68a' },
    diretoria:  { bg: '#fef2f2', text: '#991b1b', border: '#fecaca' },
  }

  const colors = NIVEL_COLORS[alcada.nivel]

  async function handleAprovar() {
    setLoading(true)
    try {
      const userId = getAuthUserId()
      await registrarDecisaoRegulacao(sinistroId, {
        tipo: 'aprovar',
        valorIndenizacao: valorIndenizacao,
        observacao: `Aprovado pelo subscritor. Valor: ${fmtBRL(valorIndenizacao)}`,
      }, userId)
      toast({ type: 'success', title: 'Sinistro aprovado', message: `Indenização de ${fmtBRL(valorIndenizacao)} aprovada com sucesso.` })
      setAcaoAberta(null)
      onDecisaoRegistrada?.()
    } catch (err) {
      toast({ type: 'error', title: 'Erro', message: String(err) })
    } finally {
      setLoading(false)
    }
  }

  async function handleEncaminhar() {
    if (!motivoEnc.trim()) { toast({ type: 'error', title: 'Campo obrigatório', message: 'Informe o motivo do encaminhamento.' }); return }
    setLoading(true)
    try {
      const userId = getAuthUserId()
      await registrarDecisaoRegulacao(sinistroId, {
        tipo: 'encaminhar',
        motivo: motivoEnc,
        supervisorId: supervisorIdEnc,
      }, userId)
      toast({ type: 'success', title: 'Encaminhado', message: 'Sinistro encaminhado ao supervisor.' })
      setAcaoAberta(null)
      setMotivoEnc('')
      onDecisaoRegistrada?.()
    } catch (err) {
      toast({ type: 'error', title: 'Erro', message: String(err) })
    } finally {
      setLoading(false)
    }
  }

  async function handleNegar() {
    if (!motivoNeg.trim()) { toast({ type: 'error', title: 'Campo obrigatório', message: 'Informe o motivo da negativa.' }); return }
    setLoading(true)
    try {
      const userId = getAuthUserId()
      await registrarDecisaoRegulacao(sinistroId, {
        tipo: 'negar',
        motivo: motivoNeg,
        motivoInterno: motivoInternoNeg || undefined,
      }, userId)
      toast({ type: 'success', title: 'Sinistro negado', message: 'Negativa registrada e comunicada.' })
      setAcaoAberta(null)
      setMotivoNeg('')
      setMotivoInternoNeg('')
      onDecisaoRegistrada?.()
    } catch (err) {
      toast({ type: 'error', title: 'Erro', message: String(err) })
    } finally {
      setLoading(false)
    }
  }

  return (
    <section style={{ background: 'var(--bg-surface)', borderRadius: 8, border: '1px solid var(--border-color, #e5e7eb)', padding: 20 }}>
      <h3 style={{ margin: '0 0 14px', fontSize: 14, fontWeight: 700, color: 'var(--stg-navy)', display: 'flex', alignItems: 'center', gap: 8 }}>
        <span>⚖️</span> Alçada de Aprovação
      </h3>

      {/* Valor e nível */}
      <div style={{ marginBottom: 14 }}>
        <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--stg-navy)', lineHeight: 1 }}>
          {fmtBRL(valorIndenizacao)}
        </div>
        <div style={{ fontSize: 12, color: '#6b7280', marginTop: 2 }}>Valor final calculado</div>
      </div>

      <div style={{
        padding: '10px 14px',
        borderRadius: 6,
        background: colors.bg,
        border: `1px solid ${colors.border}`,
        marginBottom: 16,
      }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: colors.text, marginBottom: 2 }}>
          {alcada.label}
        </div>
        <div style={{ fontSize: 12, color: colors.text, opacity: 0.8 }}>
          {alcada.nivel === 'subscritor' && 'Até R$50.000 — Aprovação direta pelo subscritor'}
          {alcada.nivel === 'supervisor' && 'R$50.001 a R$200.000 — Necessita aprovação do supervisor'}
          {alcada.nivel === 'diretoria'  && 'Acima de R$200.000 — Necessita aprovação da diretoria'}
        </div>
      </div>

      {/* Botões de ação (só backoffice) */}
      {isBackoffice && acaoAberta === null && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {podeAprovarSozinho ? (
            <button
              onClick={() => setAcaoAberta('aprovar')}
              style={{
                padding: '10px 16px',
                borderRadius: 6,
                border: 'none',
                background: '#166534',
                color: '#fff',
                fontSize: 13,
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
              }}
            >
              ✅ Aprovar indenização
            </button>
          ) : (
            <div style={{ fontSize: 12, color: '#92400e', background: '#fffbeb', padding: '8px 12px', borderRadius: 6, border: '1px solid #fde68a' }}>
              ⚠️ Sua alçada não cobre este valor. Use "Encaminhar" para o nível adequado.
            </div>
          )}

          <button
            onClick={() => setAcaoAberta('encaminhar')}
            style={{
              padding: '10px 16px',
              borderRadius: 6,
              border: '1px solid #d1d5db',
              background: '#f9fafb',
              color: '#374151',
              fontSize: 13,
              fontWeight: 600,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
            }}
          >
            👥 Encaminhar para supervisor
          </button>

          <button
            onClick={() => setAcaoAberta('negar')}
            style={{
              padding: '10px 16px',
              borderRadius: 6,
              border: '1px solid #fca5a5',
              background: '#fff',
              color: '#dc2626',
              fontSize: 13,
              fontWeight: 600,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
            }}
          >
            ❌ Negar sinistro
          </button>
        </div>
      )}

      {/* Formulário Aprovar */}
      {isBackoffice && acaoAberta === 'aprovar' && (
        <div style={{ background: '#f0fdf4', borderRadius: 8, padding: 16, border: '1px solid #bbf7d0' }}>
          <p style={{ margin: '0 0 12px', fontSize: 13, fontWeight: 600, color: '#166534' }}>
            Confirmar aprovação de {fmtBRL(valorIndenizacao)}?
          </p>
          <p style={{ margin: '0 0 16px', fontSize: 12, color: '#6b7280' }}>
            Esta ação registrará a decisão, emitirá eventos no sistema e comunicará as partes envolvidas.
          </p>
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              onClick={handleAprovar}
              disabled={loading}
              style={{
                flex: 1, padding: '9px 0', borderRadius: 6, border: 'none',
                background: '#166534', color: '#fff', fontSize: 13, fontWeight: 700,
                cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.7 : 1,
              }}
            >
              {loading ? 'Processando...' : '✅ Confirmar aprovação'}
            </button>
            <button
              onClick={() => setAcaoAberta(null)}
              disabled={loading}
              style={{
                padding: '9px 16px', borderRadius: 6, border: '1px solid #d1d5db',
                background: '#fff', color: '#374151', fontSize: 13, cursor: 'pointer',
              }}
            >
              Cancelar
            </button>
          </div>
        </div>
      )}

      {/* Formulário Encaminhar */}
      {isBackoffice && acaoAberta === 'encaminhar' && (
        <div style={{ background: '#fffbeb', borderRadius: 8, padding: 16, border: '1px solid #fde68a' }}>
          <p style={{ margin: '0 0 12px', fontSize: 13, fontWeight: 600, color: '#92400e' }}>
            👥 Encaminhar para supervisor
          </p>

          <div style={{ marginBottom: 10 }}>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#374151', marginBottom: 4 }}>Supervisor</label>
            <select
              value={supervisorIdEnc}
              onChange={e => setSupervisorIdEnc(e.target.value)}
              style={{ width: '100%', padding: '7px 10px', borderRadius: 6, border: '1px solid #d1d5db', fontSize: 13, background: '#fff' }}
            >
              <option value="usr-004">Maria Santos (Backoffice Sênior)</option>
              <option value="usr-005">Admin Geral (Diretoria)</option>
            </select>
          </div>

          <div style={{ marginBottom: 12 }}>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#374151', marginBottom: 4 }}>Motivo do encaminhamento *</label>
            <textarea
              value={motivoEnc}
              onChange={e => setMotivoEnc(e.target.value)}
              placeholder="Descreva o motivo para encaminhamento ao supervisor..."
              rows={3}
              style={{ width: '100%', padding: '7px 10px', borderRadius: 6, border: '1px solid #d1d5db', fontSize: 13, resize: 'vertical', fontFamily: 'inherit', boxSizing: 'border-box' }}
            />
          </div>

          <div style={{ display: 'flex', gap: 8 }}>
            <button
              onClick={handleEncaminhar}
              disabled={loading}
              style={{
                flex: 1, padding: '9px 0', borderRadius: 6, border: 'none',
                background: '#92400e', color: '#fff', fontSize: 13, fontWeight: 700,
                cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.7 : 1,
              }}
            >
              {loading ? 'Enviando...' : '👥 Encaminhar'}
            </button>
            <button
              onClick={() => { setAcaoAberta(null); setMotivoEnc('') }}
              disabled={loading}
              style={{
                padding: '9px 16px', borderRadius: 6, border: '1px solid #d1d5db',
                background: '#fff', color: '#374151', fontSize: 13, cursor: 'pointer',
              }}
            >
              Cancelar
            </button>
          </div>
        </div>
      )}

      {/* Formulário Negar */}
      {isBackoffice && acaoAberta === 'negar' && (
        <div style={{ background: '#fef2f2', borderRadius: 8, padding: 16, border: '1px solid #fecaca' }}>
          <p style={{ margin: '0 0 12px', fontSize: 13, fontWeight: 600, color: '#991b1b' }}>
            ❌ Negar sinistro
          </p>

          <div style={{ marginBottom: 10 }}>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#374151', marginBottom: 4 }}>Motivo da negativa (comunicado ao corretor) *</label>
            <textarea
              value={motivoNeg}
              onChange={e => setMotivoNeg(e.target.value)}
              placeholder="Motivo que será comunicado ao corretor e segurado..."
              rows={3}
              style={{ width: '100%', padding: '7px 10px', borderRadius: 6, border: '1px solid #d1d5db', fontSize: 13, resize: 'vertical', fontFamily: 'inherit', boxSizing: 'border-box' }}
            />
          </div>

          <div style={{ marginBottom: 12 }}>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#374151', marginBottom: 4 }}>Motivo interno (opcional — só backoffice vê)</label>
            <textarea
              value={motivoInternoNeg}
              onChange={e => setMotivoInternoNeg(e.target.value)}
              placeholder="Observação interna confidencial..."
              rows={2}
              style={{ width: '100%', padding: '7px 10px', borderRadius: 6, border: '1px solid #d1d5db', fontSize: 13, resize: 'vertical', fontFamily: 'inherit', boxSizing: 'border-box' }}
            />
          </div>

          <div style={{ display: 'flex', gap: 8 }}>
            <button
              onClick={handleNegar}
              disabled={loading}
              style={{
                flex: 1, padding: '9px 0', borderRadius: 6, border: 'none',
                background: '#dc2626', color: '#fff', fontSize: 13, fontWeight: 700,
                cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.7 : 1,
              }}
            >
              {loading ? 'Processando...' : '❌ Confirmar negativa'}
            </button>
            <button
              onClick={() => { setAcaoAberta(null); setMotivoNeg(''); setMotivoInternoNeg('') }}
              disabled={loading}
              style={{
                padding: '9px 16px', borderRadius: 6, border: '1px solid #d1d5db',
                background: '#fff', color: '#374151', fontSize: 13, cursor: 'pointer',
              }}
            >
              Cancelar
            </button>
          </div>
        </div>
      )}

      {/* Mensagem se não é backoffice */}
      {!isBackoffice && (
        <p style={{ fontSize: 12, color: '#9ca3af', margin: 0, textAlign: 'center', padding: '8px 0' }}>
          Apenas backoffice pode registrar decisões de alçada.
        </p>
      )}
    </section>
  )
}
