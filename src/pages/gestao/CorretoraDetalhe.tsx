import React, { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { Topbar } from '../../components/layout/Topbar'
import { Icon } from '../../components/ui/Icon'
import { useCorretora } from '../../hooks/queries/useCorretoras'
import { corretorasService } from '../../services/corretoras.service'
import { useToast } from '../../components/ToastProvider'
import { useAuth } from '../../contexts/AuthContext'
import { IfCan } from '../../components/auth'
import { MOCK_USERS } from '../../mocks/users.mock'
import { MOCK_APOLICES } from '../../mocks'

function fmtBRL(v: number) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 }).format(v)
}

type Tab = 'dados' | 'corretores' | 'producao'

export default function CorretoraDetalhe() {
  const { id = '' } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const toast = useToast()
  const { can } = useAuth()

  const { data: corretora, isLoading, isError } = useCorretora(id)
  const [tab, setTab] = useState<Tab>('dados')
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState<Record<string, string>>({})

  // Dados dos corretores vinculados
  const corretores = MOCK_USERS.filter(u => u.role === 'corretor' && u.corretora.id === id)
  const corretorIds = corretores.map(u => u.id)
  const apolices = MOCK_APOLICES.filter(a => corretorIds.includes(a.corretorId ?? ''))
  const premioTotal = apolices.filter(a => a.status === 'ativa').reduce((s, a) => s + (a.premioTotal ?? 0), 0)

  async function handleSave() {
    if (!corretora) return
    setSaving(true)
    try {
      const patch: Record<string, unknown> = {}
      if (form.comissaoPct) patch.comissaoPct = parseFloat(form.comissaoPct)
      if (form.email)       patch.email = form.email
      if (form.telefone)    patch.telefone = form.telefone
      await corretorasService.update(id, patch as Parameters<typeof corretorasService.update>[1])
      await queryClient.invalidateQueries({ queryKey: ['corretoras'] })
      toast.success('Corretora atualizada com sucesso!')
      setForm({})
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : 'Erro ao salvar')
    } finally { setSaving(false) }
  }

  if (isLoading) return <div className="page"><div className="content" style={{ padding: '3rem', textAlign: 'center', color: '#9ca3af' }}>Carregando…</div></div>
  if (isError || !corretora) return (
    <div className="page">
      <div className="content">
        <Topbar crumbs={[{ label: 'Corretoras', to: '/gestao/corretoras' }, { label: 'Não encontrada' }]} />
        <div style={{ padding: '3rem', textAlign: 'center' }}>
          <div style={{ fontSize: 14, color: '#6b7280' }}>Corretora não encontrada.</div>
          <button className="btn btn--ghost btn--sm" style={{ marginTop: 12 }} onClick={() => navigate('/gestao/corretoras')}>
            ← Voltar
          </button>
        </div>
      </div>
    </div>
  )

  const fieldVal = (key: keyof typeof corretora) =>
    form[key as string] !== undefined ? form[key as string] : String(corretora[key] ?? '')

  return (
    <div className="page">
      <Topbar
        crumbs={[
          { label: 'Gestão',     to: '/gestao/relatorios' },
          { label: 'Corretoras', to: '/gestao/corretoras' },
          { label: corretora.razaoSocial },
        ]}
      />

      <div className="content">
        {/* Cabeçalho */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24 }}>
          <div style={{
            width: 48, height: 48, borderRadius: 12,
            background: 'var(--stg-navy-100)', display: 'flex',
            alignItems: 'center', justifyContent: 'center',
          }}>
            <Icon name="building" size={22} />
          </div>
          <div>
            <h1 className="page__title" style={{ margin: 0 }}>{corretora.razaoSocial}</h1>
            <div style={{ fontSize: 13, color: '#6b7280' }}>SUSEP {corretora.susep} · CNPJ {corretora.cnpj}</div>
          </div>
          <span className={`badge ${corretora.ativa ? 'badge--sage' : 'badge--coral'}`} style={{ marginLeft: 'auto' }}>
            <span className="badge__dot" /> {corretora.ativa ? 'Ativa' : 'Inativa'}
          </span>
        </div>

        {/* KPIs */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 24 }}>
          {[
            { label: 'Corretores vinculados', value: corretores.length },
            { label: 'Apólices ativas',        value: apolices.filter(a => a.status === 'ativa').length },
            { label: 'Prêmio anual (ativas)',   value: fmtBRL(premioTotal) },
          ].map(k => (
            <div key={k.label} className="kpi" style={{ padding: '0.875rem 1.25rem' }}>
              <div className="kpi__label">{k.label}</div>
              <div className="kpi__value" style={{ fontSize: 20 }}>{k.value}</div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="tabs" style={{ marginBottom: 20 }}>
          {(['dados', 'corretores', 'producao'] as Tab[]).map(t => (
            <button
              key={t}
              className={`tab ${tab === t ? 'is-active' : ''}`}
              onClick={() => setTab(t)}
            >
              {{ dados: 'Dados', corretores: 'Corretores', producao: 'Produção' }[t]}
            </button>
          ))}
        </div>

        {/* ── Tab: Dados ──────────────────────────────────────────────────────── */}
        {tab === 'dados' && (
          <div className="card" style={{ padding: '1.5rem', maxWidth: 640 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              {[
                { key: 'razaoSocial', label: 'Razão Social', readOnly: true },
                { key: 'cnpj',        label: 'CNPJ',          readOnly: true },
                { key: 'susep',       label: 'SUSEP',          readOnly: true },
                { key: 'comissaoPct', label: 'Comissão (%)',   readOnly: !can('corretora.gerenciar') },
                { key: 'email',       label: 'E-mail',         readOnly: !can('corretora.gerenciar') },
                { key: 'telefone',    label: 'Telefone',       readOnly: !can('corretora.gerenciar') },
              ].map(({ key, label, readOnly }) => (
                <div key={key}>
                  <label style={{ fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 4 }}>{label}</label>
                  <input
                    className="input"
                    readOnly={readOnly}
                    value={fieldVal(key as keyof typeof corretora)}
                    onChange={e => !readOnly && setForm(prev => ({ ...prev, [key]: e.target.value }))}
                    style={{ width: '100%', background: readOnly ? '#f9fafb' : undefined, cursor: readOnly ? 'default' : undefined }}
                  />
                </div>
              ))}
            </div>

            <IfCan perm="corretora.gerenciar">
              {Object.keys(form).length > 0 && (
                <div style={{ marginTop: 16, display: 'flex', gap: 8 }}>
                  <button
                    className="btn btn--ghost btn--sm"
                    onClick={() => setForm({})}
                    disabled={saving}
                  >
                    Cancelar
                  </button>
                  <button
                    className="btn btn--primary btn--sm"
                    onClick={handleSave}
                    disabled={saving}
                  >
                    {saving ? 'Salvando…' : 'Salvar Alterações'}
                  </button>
                </div>
              )}
            </IfCan>
          </div>
        )}

        {/* ── Tab: Corretores ─────────────────────────────────────────────────── */}
        {tab === 'corretores' && (
          <div className="table-wrap">
            {corretores.length === 0 ? (
              <div style={{ padding: '3rem', textAlign: 'center', color: '#9ca3af', fontSize: 14 }}>
                Nenhum corretor vinculado a esta corretora.
              </div>
            ) : (
              <table className="table">
                <thead>
                  <tr>
                    <th>Nome</th>
                    <th>E-mail</th>
                    <th style={{ textAlign: 'center' }}>Apólices</th>
                    <th style={{ width: 100 }}>Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {corretores.map(u => {
                    const apolicesCorretor = apolices.filter(a => a.corretorId === u.id && a.status === 'ativa').length
                    return (
                      <tr key={u.id}>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <div style={{
                              width: 32, height: 32, borderRadius: '50%',
                              background: 'var(--stg-navy-100)', color: 'var(--stg-navy)',
                              display: 'flex', alignItems: 'center', justifyContent: 'center',
                              fontSize: 12, fontWeight: 700,
                            }}>
                              {u.initials}
                            </div>
                            <div>
                              <div style={{ fontWeight: 600, fontSize: 13 }}>{u.name}</div>
                              <div style={{ fontSize: 11, color: '#9ca3af' }}>{u.role}</div>
                            </div>
                          </div>
                        </td>
                        <td style={{ fontSize: 12, color: '#6b7280' }}>{u.email}</td>
                        <td style={{ textAlign: 'center', fontWeight: 600 }}>{apolicesCorretor}</td>
                        <td>
                          <IfCan perm="usuario.gerenciar">
                            <button
                              className="btn btn--ghost btn--sm"
                              onClick={() => navigate(`/admin/usuarios`)}
                            >
                              Ver perfil
                            </button>
                          </IfCan>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* ── Tab: Produção ───────────────────────────────────────────────────── */}
        {tab === 'producao' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
            {[
              { label: 'Prêmio total emitido',  value: fmtBRL(premioTotal) },
              { label: 'Apólices ativas',        value: apolices.filter(a => a.status === 'ativa').length },
              { label: 'Apólices canceladas',    value: apolices.filter(a => a.status === 'cancelada').length },
              { label: 'Apólices vencidas',      value: apolices.filter(a => a.status === 'vencida').length },
              { label: 'Total apólices',         value: apolices.length },
              { label: 'Comissão (%)',            value: `${corretora.comissaoPct}%` },
            ].map(k => (
              <div key={k.label} className="kpi" style={{ padding: '1rem 1.25rem' }}>
                <div className="kpi__label">{k.label}</div>
                <div className="kpi__value" style={{ fontSize: 22 }}>{k.value}</div>
              </div>
            ))}

            <div className="card" style={{ gridColumn: 'span 3', padding: '1.25rem', marginTop: 8 }}>
              <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 12, color: '#374151' }}>
                Apólices desta corretora
              </div>
              {apolices.length === 0 ? (
                <div style={{ color: '#9ca3af', fontSize: 13 }}>Nenhuma apólice encontrada.</div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {apolices.slice(0, 8).map(a => (
                    <div key={a.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, padding: '6px 0', borderBottom: '1px solid #f3f4f6' }}>
                      <span style={{ fontWeight: 600 }}>{a.numero}</span>
                      <span style={{ color: '#6b7280' }}>{a.seguradoNome}</span>
                      <span className={`badge ${a.status === 'ativa' ? 'badge--sage' : 'badge--slate'}`}>{a.status}</span>
                      <span style={{ fontVariantNumeric: 'tabular-nums' }}>{fmtBRL(a.premioTotal ?? 0)}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
