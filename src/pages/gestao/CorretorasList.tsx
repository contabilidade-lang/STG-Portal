import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { Topbar } from '../../components/layout/Topbar'
import { Icon } from '../../components/ui/Icon'
import { useCorretoras } from '../../hooks/queries/useCorretoras'
import { corretorasService } from '../../services/corretoras.service'
import { useToast } from '../../components/ToastProvider'
import { useAuth } from '../../contexts/AuthContext'
import { IfCan } from '../../components/auth'
import { MOCK_USERS } from '../../mocks/users.mock'
import { MOCK_APOLICES } from '../../mocks'

// ─── Helpers ──────────────────────────────────────────────────────────────────

function fmtBRL(v: number) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 }).format(v)
}

function corretoresCount(corretoraId: string): number {
  return MOCK_USERS.filter(u => u.role === 'corretor' && u.corretora.id === corretoraId).length
}

function premioAnual(corretoraId: string): number {
  // Usa MOCK_APOLICES para agregar prêmio das apólices dos corretores da corretora
  const corretorIds = MOCK_USERS
    .filter(u => u.role === 'corretor' && u.corretora.id === corretoraId)
    .map(u => u.id)
  return MOCK_APOLICES
    .filter(a => corretorIds.includes(a.corretorId ?? '') && a.status === 'ativa')
    .reduce((sum, a) => sum + (a.premioTotal ?? 0), 0)
}

// ─── Modal nova corretora ─────────────────────────────────────────────────────

function NovaCorretoraModal({ onClose, onSave }: { onClose: () => void; onSave: () => void }) {
  const toast = useToast()
  const queryClient = useQueryClient()
  const [form, setForm] = useState({
    razaoSocial: '', cnpj: '', susep: '', comissaoPct: '20', email: '', telefone: '',
  })
  const [saving, setSaving] = useState(false)

  function handleChange(k: string, v: string) {
    setForm(prev => ({ ...prev, [k]: v }))
  }

  async function handleSave() {
    if (!form.razaoSocial || !form.cnpj || !form.susep) {
      toast.error('Razão social, CNPJ e SUSEP são obrigatórios')
      return
    }
    setSaving(true)
    try {
      await corretorasService.create({
        razaoSocial: form.razaoSocial,
        cnpj: form.cnpj,
        susep: form.susep,
        comissaoPct: parseFloat(form.comissaoPct) || 20,
        ativa: true,
        email: form.email || undefined,
        telefone: form.telefone || undefined,
      })
      await queryClient.invalidateQueries({ queryKey: ['corretoras'] })
      toast.success('Corretora criada com sucesso!')
      onSave()
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : 'Erro ao criar corretora')
    } finally { setSaving(false) }
  }

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 2000,
      background: 'rgba(0,0,0,0.4)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
    }}>
      <div style={{
        background: '#fff', borderRadius: 16, padding: '1.5rem',
        width: 520, maxWidth: '90vw', boxShadow: '0 24px 64px rgba(0,0,0,0.18)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
          <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>Nova Corretora</h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af' }}>
            <Icon name="x" size={18} />
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          {[
            { key: 'razaoSocial', label: 'Razão Social *', span: 2 },
            { key: 'cnpj', label: 'CNPJ *' },
            { key: 'susep', label: 'SUSEP *' },
            { key: 'comissaoPct', label: 'Comissão (%)' },
            { key: 'email', label: 'E-mail' },
            { key: 'telefone', label: 'Telefone', span: 1 },
          ].map(({ key, label, span }) => (
            <div key={key} style={{ gridColumn: span === 2 ? 'span 2' : undefined }}>
              <label style={{ fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 4 }}>{label}</label>
              <input
                className="input"
                value={form[key as keyof typeof form]}
                onChange={e => handleChange(key, e.target.value)}
                style={{ width: '100%' }}
              />
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', gap: 8, marginTop: 20, justifyContent: 'flex-end' }}>
          <button className="btn btn--ghost btn--sm" onClick={onClose} disabled={saving}>Cancelar</button>
          <button className="btn btn--primary btn--sm" onClick={handleSave} disabled={saving}>
            {saving ? 'Salvando…' : 'Criar Corretora'}
          </button>
        </div>
      </div>
    </div>
  )
}

// ─── Componente principal ─────────────────────────────────────────────────────

export default function CorretorasList() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const toast = useToast()
  const { can } = useAuth()

  const { data: corretoras = [], isLoading } = useCorretoras()
  const [showModal, setShowModal] = useState(false)
  const [toggling, setToggling] = useState<string | null>(null)

  async function handleToggle(id: string) {
    setToggling(id)
    try {
      await corretorasService.toggleAtiva(id)
      await queryClient.invalidateQueries({ queryKey: ['corretoras'] })
      toast.success('Status alterado com sucesso.')
    } catch {
      toast.error('Erro ao alterar status.')
    } finally { setToggling(null) }
  }

  return (
    <div className="page">
      <Topbar
        crumbs={[
          { label: 'Gestão', to: '/gestao/relatorios' },
          { label: 'Corretoras' },
        ]}
        actions={
          <IfCan perm="corretora.gerenciar">
            <button className="btn btn--primary btn--sm" onClick={() => setShowModal(true)}>
              <Icon name="plus" size={14} /> Nova Corretora
            </button>
          </IfCan>
        }
      />

      <div className="content">
        <h1 className="page__title">Corretoras Parceiras</h1>

        {isLoading ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: '#9ca3af' }}>Carregando…</div>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Razão Social</th>
                  <th>CNPJ</th>
                  <th style={{ textAlign: 'center' }}>Comissão</th>
                  <th style={{ textAlign: 'center' }}>Corretores</th>
                  <th style={{ textAlign: 'right' }}>Prêmio Anual</th>
                  <th style={{ textAlign: 'center' }}>Status</th>
                  <th style={{ width: 160 }}>Ações</th>
                </tr>
              </thead>
              <tbody>
                {corretoras.map(cor => {
                  const nCorretores = corretoresCount(cor.id)
                  const premio      = premioAnual(cor.id)
                  return (
                    <tr key={cor.id} style={{ cursor: 'pointer' }}
                      onClick={() => navigate(`/gestao/corretoras/${cor.id}`)}>
                      <td>
                        <div style={{ fontWeight: 600, color: 'var(--stg-navy)' }}>{cor.razaoSocial}</div>
                        {cor.email && <div style={{ fontSize: 11, color: '#9ca3af' }}>{cor.email}</div>}
                      </td>
                      <td style={{ fontFamily: 'monospace', fontSize: 12 }}>{cor.cnpj}</td>
                      <td style={{ textAlign: 'center', fontWeight: 700 }}>{cor.comissaoPct}%</td>
                      <td style={{ textAlign: 'center' }}>
                        <span style={{ fontWeight: 600 }}>{nCorretores}</span>
                      </td>
                      <td style={{ textAlign: 'right', fontVariantNumeric: 'tabular-nums', fontWeight: 600 }}>
                        {premio > 0 ? fmtBRL(premio) : '—'}
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        <span className={`badge ${cor.ativa ? 'badge--sage' : 'badge--coral'}`}>
                          <span className="badge__dot" />
                          {cor.ativa ? 'Ativa' : 'Inativa'}
                        </span>
                      </td>
                      <td onClick={e => e.stopPropagation()}>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button
                            className="btn btn--ghost btn--sm"
                            onClick={() => navigate(`/gestao/corretoras/${cor.id}`)}
                          >
                            Ver
                          </button>
                          <IfCan perm="corretora.gerenciar">
                            <button
                              className="btn btn--ghost btn--sm"
                              disabled={toggling === cor.id}
                              onClick={() => handleToggle(cor.id)}
                              style={{ color: cor.ativa ? '#ef4444' : '#10b981' }}
                            >
                              {toggling === cor.id ? '…' : cor.ativa ? 'Desativar' : 'Ativar'}
                            </button>
                          </IfCan>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showModal && (
        <NovaCorretoraModal
          onClose={() => setShowModal(false)}
          onSave={() => setShowModal(false)}
        />
      )}
    </div>
  )
}
