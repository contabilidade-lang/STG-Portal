import React, { useState } from 'react'
import { useAgendamentosStore } from '../../stores/agendamentos.store'
import { useAuth } from '../../contexts/AuthContext'
import { useToast } from '../ToastProvider'
import { eventBus } from '../../services/events/eventBus'
import type { PeriodicidadeAgendamento } from '../../types/Relatorio'

const USUARIOS_MOCK = [
  { id: 'usr-001', nome: 'Gean Moreira' },
  { id: 'usr-002', nome: 'Priscila Amaral' },
  { id: 'usr-003', nome: 'Ricardo Fontes' },
  { id: 'usr-004', nome: 'Ana Lima (Backoffice)' },
  { id: 'usr-005', nome: 'Admin STG' },
]

interface Props {
  relatorioId: string
  relatorioNome: string
  onClose: () => void
}

export function AgendamentoModal({ relatorioId, relatorioNome, onClose }: Props) {
  const { user } = useAuth()
  const { success } = useToast()
  const addAgendamento = useAgendamentosStore(s => s.addAgendamento)

  const [destinatarios, setDestinatarios] = useState<string[]>([user?.id ?? 'usr-001'])
  const [periodicidade, setPeriodicidade] = useState<PeriodicidadeAgendamento>('semanal')
  const [horario, setHorario] = useState('08:00')
  const [formato, setFormato] = useState<'xlsx' | 'pdf' | 'csv'>('pdf')
  const [saving, setSaving] = useState(false)

  function toggleDest(id: string) {
    setDestinatarios(prev =>
      prev.includes(id) ? prev.filter(d => d !== id) : [...prev, id]
    )
  }

  async function handleSalvar() {
    if (destinatarios.length === 0) return
    setSaving(true)
    await new Promise(r => setTimeout(r, 500))

    const agend = addAgendamento({
      relatorioId,
      relatorioNome,
      destinatarios,
      periodicidade,
      horario,
      formato,
      ativo: true,
      criadoPor: user?.id ?? 'sistema',
    })

    await eventBus.emit(
      'relatorio.agendado',
      { agendamentoId: agend.id, relatorioId, relatorioNome, destinatarios, periodicidade, formato },
      { tipo: 'apolice', id: relatorioId },
      user?.id ?? 'sistema'
    )

    setSaving(false)
    success('Agendamento criado!', { descricao: `${relatorioNome} — ${periodicidade} às ${horario}` })
    onClose()
  }

  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000,
    }}
      onClick={e => { if (e.target === e.currentTarget) onClose() }}
    >
      <div style={{
        background: 'var(--bg-surface)', borderRadius: 16, padding: 32, width: 480,
        boxShadow: 'var(--shadow-lg)',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: 'var(--text-primary)' }}>
            📅 Agendar Envio
          </h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 18, color: 'var(--text-secondary)' }}>✕</button>
        </div>

        <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 20, background: 'var(--bg-page)', padding: '8px 12px', borderRadius: 8 }}>
          <strong>Relatório:</strong> {relatorioNome}
        </div>

        {/* Periodicidade */}
        <div style={{ marginBottom: 16 }}>
          <label style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-primary)', display: 'block', marginBottom: 6 }}>Periodicidade</label>
          <div style={{ display: 'flex', gap: 8 }}>
            {(['diaria', 'semanal', 'mensal'] as PeriodicidadeAgendamento[]).map(p => (
              <button
                key={p}
                onClick={() => setPeriodicidade(p)}
                style={{
                  flex: 1, padding: '8px', fontSize: 13, border: '1px solid var(--border-default)',
                  borderRadius: 8, cursor: 'pointer',
                  background: periodicidade === p ? 'var(--stg-navy)' : 'transparent',
                  color: periodicidade === p ? '#fff' : 'var(--text-primary)',
                }}
              >
                {p.charAt(0).toUpperCase() + p.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* Horário */}
        <div style={{ marginBottom: 16 }}>
          <label style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-primary)', display: 'block', marginBottom: 6 }}>Horário</label>
          <input
            type="time"
            value={horario}
            onChange={e => setHorario(e.target.value)}
            style={{ padding: '8px 12px', borderRadius: 8, border: '1px solid var(--border-default)', fontSize: 13, width: '100%' }}
          />
        </div>

        {/* Formato */}
        <div style={{ marginBottom: 16 }}>
          <label style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-primary)', display: 'block', marginBottom: 6 }}>Formato</label>
          <select
            value={formato}
            onChange={e => setFormato(e.target.value as 'xlsx' | 'pdf' | 'csv')}
            style={{ padding: '8px 12px', borderRadius: 8, border: '1px solid var(--border-default)', fontSize: 13, width: '100%', background: 'var(--bg-surface)' }}
          >
            <option value="pdf">PDF</option>
            <option value="xlsx">XLSX</option>
            <option value="csv">CSV</option>
          </select>
        </div>

        {/* Destinatários */}
        <div style={{ marginBottom: 20 }}>
          <label style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-primary)', display: 'block', marginBottom: 6 }}>Destinatários</label>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 160, overflowY: 'auto', border: '1px solid var(--border-default)', borderRadius: 8, padding: 10 }}>
            {USUARIOS_MOCK.map(u => (
              <label key={u.id} style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 13 }}>
                <input
                  type="checkbox"
                  checked={destinatarios.includes(u.id)}
                  onChange={() => toggleDest(u.id)}
                />
                {u.nome}
              </label>
            ))}
          </div>
        </div>

        {/* Nota */}
        <div style={{ fontSize: 12, color: 'var(--text-secondary)', background: '#FEF3C7', border: '1px solid #F59E0B', borderRadius: 8, padding: '8px 12px', marginBottom: 20 }}>
          ⚙️ Modo demonstrativo — envio real de e-mail não é executado.
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={onClose} style={{ flex: 1, padding: 10, border: '1px solid var(--border-default)', borderRadius: 8, background: 'transparent', cursor: 'pointer', fontSize: 14 }}>
            Cancelar
          </button>
          <button
            onClick={handleSalvar}
            disabled={saving || destinatarios.length === 0}
            style={{ flex: 1, padding: 10, border: 'none', borderRadius: 8, background: 'var(--stg-navy)', color: '#fff', cursor: saving ? 'not-allowed' : 'pointer', fontSize: 14, fontWeight: 600, opacity: saving ? 0.7 : 1 }}
          >
            {saving ? 'Salvando…' : 'Criar Agendamento'}
          </button>
        </div>
      </div>
    </div>
  )
}
