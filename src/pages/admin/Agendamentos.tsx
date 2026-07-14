import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAgendamentosStore } from '../../stores/agendamentos.store'
import { useToast } from '../../components/ToastProvider'
import { AgendamentoModal } from '../../components/relatorios/AgendamentoModal'
import type { AgendamentoRelatorio } from '../../types/Relatorio'

const PERIODO_LABEL: Record<string, string> = {
  diaria: 'Diária',
  semanal: 'Semanal',
  mensal: 'Mensal',
}

export default function Agendamentos() {
  const navigate = useNavigate()
  const { success } = useToast()
  const { agendamentos, toggleAtivo, removeAgendamento } = useAgendamentosStore()
  const [showModal, setShowModal] = useState(false)

  function handleToggle(id: string) {
    toggleAtivo(id)
    const a = agendamentos.find(ag => ag.id === id)
    success(`Agendamento ${a?.ativo ? 'pausado' : 'ativado'}`, { descricao: a?.relatorioNome })
  }

  function handleRemove(id: string) {
    removeAgendamento(id)
    success('Agendamento removido')
  }

  return (
    <div style={{ padding: '32px 40px', maxWidth: 1100, margin: '0 auto' }}>
      {/* Breadcrumb */}
      <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 20 }}>
        <span style={{ cursor: 'pointer' }} onClick={() => navigate('/relatorios')}>Relatórios</span>
        <span style={{ margin: '0 6px' }}>›</span>
        <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>Agendamentos</span>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
            📅 Agendamentos de Relatórios
          </h1>
          <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>
            Gerencie os envios periódicos de relatórios
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          style={{ padding: '10px 20px', background: 'var(--stg-navy)', color: '#fff', border: 'none', borderRadius: 8, fontSize: 14, fontWeight: 600, cursor: 'pointer' }}
        >
          + Novo Agendamento
        </button>
      </div>

      {/* Nota */}
      <div style={{ fontSize: 12, color: '#92400E', background: '#FEF3C7', border: '1px solid #F59E0B', borderRadius: 8, padding: '10px 14px', marginBottom: 20 }}>
        ⚙️ Modo demonstrativo — envios reais de e-mail não são executados. Os agendamentos são persistidos localmente.
      </div>

      {agendamentos.length === 0 ? (
        <div style={{
          background: 'var(--bg-surface)', border: '1px solid var(--border-default)', borderRadius: 12,
          padding: '60px 40px', textAlign: 'center',
        }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>📅</div>
          <div style={{ fontSize: 16, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 8 }}>
            Nenhum agendamento criado
          </div>
          <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 20 }}>
            Acesse qualquer relatório e clique em "Agendar envio" para criar um agendamento.
          </div>
          <button
            onClick={() => navigate('/relatorios')}
            style={{ padding: '10px 20px', background: 'var(--stg-navy)', color: '#fff', border: 'none', borderRadius: 8, fontSize: 14, cursor: 'pointer' }}
          >
            Ir para Relatórios
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {agendamentos.map(a => (
            <AgendamentoCard
              key={a.id}
              agendamento={a}
              onToggle={() => handleToggle(a.id)}
              onRemove={() => handleRemove(a.id)}
            />
          ))}
        </div>
      )}

      {showModal && (
        <AgendamentoModal
          relatorioId="avulso"
          relatorioNome="Relatório Avulso"
          onClose={() => setShowModal(false)}
        />
      )}
    </div>
  )
}

function AgendamentoCard({
  agendamento: a,
  onToggle,
  onRemove,
}: {
  agendamento: AgendamentoRelatorio
  onToggle: () => void
  onRemove: () => void
}) {
  return (
    <div style={{
      background: 'var(--bg-surface)',
      border: `1px solid ${a.ativo ? 'var(--border-default)' : '#E5E7EB'}`,
      borderRadius: 12,
      padding: '20px 24px',
      display: 'flex',
      alignItems: 'center',
      gap: 16,
      opacity: a.ativo ? 1 : 0.6,
      boxShadow: 'var(--shadow-sm)',
    }}>
      {/* Toggle */}
      <div
        onClick={onToggle}
        style={{
          width: 42, height: 24, borderRadius: 12,
          background: a.ativo ? 'var(--stg-navy)' : '#D1D5DB',
          cursor: 'pointer', position: 'relative', flexShrink: 0, transition: 'background 0.2s',
        }}
      >
        <div style={{
          position: 'absolute', top: 3, left: a.ativo ? 21 : 3,
          width: 18, height: 18, borderRadius: 9,
          background: '#fff', transition: 'left 0.2s',
          boxShadow: '0 1px 3px rgba(0,0,0,0.3)',
        }} />
      </div>

      {/* Info */}
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 15, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 4 }}>
          {a.relatorioNome}
        </div>
        <div style={{ fontSize: 12, color: 'var(--text-secondary)', display: 'flex', gap: 16 }}>
          <span>📆 {PERIODO_LABEL[a.periodicidade] ?? a.periodicidade}</span>
          <span>⏰ {a.horario}</span>
          <span>📄 {a.formato.toUpperCase()}</span>
          <span>👥 {a.destinatarios.length} destinatário{a.destinatarios.length !== 1 ? 's' : ''}</span>
        </div>
      </div>

      {/* Status */}
      <span style={{
        fontSize: 12, fontWeight: 600, padding: '3px 10px', borderRadius: 10,
        background: a.ativo ? '#D1FAE5' : '#F3F4F6',
        color: a.ativo ? '#10B981' : '#6B7280',
      }}>
        {a.ativo ? 'Ativo' : 'Pausado'}
      </span>

      {/* Ação remover */}
      <button
        onClick={onRemove}
        style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#EF4444', fontSize: 18, lineHeight: 1, padding: 4 }}
        title="Remover agendamento"
      >
        ×
      </button>
    </div>
  )
}
