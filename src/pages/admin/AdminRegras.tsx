import React, { useState } from 'react'
import { Sidebar } from '../../components/layout/Sidebar'
import { Topbar } from '../../components/layout/Topbar'
import { Icon } from '../../components/ui/Icon'
import { useToast } from '../../components/ToastProvider'
import { useAuth } from '../../contexts/AuthContext'
import { useAuditLog } from '../../stores/auditoria.store'
import {
  useRegrasStore,
  type Regra,
  type RegraCampo,
  type RegraOperador,
  type RegraAcao,
  CAMPO_LABELS,
  OPERADOR_LABELS,
  ACAO_LABELS,
} from '../../stores/regras.store'

// ─── Constantes ───────────────────────────────────────────────────────────────

const CAMPOS: RegraCampo[] = [
  'premioEstimado',
  'segurado.cnaeRisco',
  'corretor.sinistralidade',
  'apolice.lmi',
  'segurado.tipo',
  'produto.ramo',
]

const OPERADORES: RegraOperador[] = ['>', '<', '=', '>=', '<=', 'contém', 'entre']

const ACOES: RegraAcao[] = [
  'exigir_aprovacao_backoffice',
  'exigir_aprovacao_supervisor',
  'aplicar_agravo',
  'recusar_automatico',
]

// ─── Helpers ──────────────────────────────────────────────────────────────────

const ACAO_COLORS: Record<RegraAcao, { bg: string; color: string; icon: string }> = {
  exigir_aprovacao_backoffice: { bg: '#eff6ff', color: '#1d4ed8', icon: 'user-check' },
  exigir_aprovacao_supervisor: { bg: '#fdf4ff', color: '#7e22ce', icon: 'shield' },
  aplicar_agravo:              { bg: '#fef9c3', color: '#a16207', icon: 'trending-up' },
  recusar_automatico:          { bg: '#fef2f2', color: '#dc2626', icon: 'x-circle' },
}

function prioColor(p: number): { bg: string; color: string } {
  if (p <= 10)  return { bg: '#fef2f2', color: '#dc2626' }
  if (p <= 30)  return { bg: '#fef9c3', color: '#a16207' }
  return { bg: '#f0fdf4', color: '#166534' }
}

function formatValor(campo: RegraCampo, valor: string): string {
  if (campo === 'premioEstimado' || campo === 'apolice.lmi') {
    const n = Number(valor)
    if (!isNaN(n)) return n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 })
  }
  if (campo === 'corretor.sinistralidade') return `${valor}%`
  return valor
}

// ─── Modal Nova/Editar Regra ──────────────────────────────────────────────────

interface RegraModalProps {
  regra?: Regra | null
  onClose: () => void
  onSave: (data: Omit<Regra, 'id' | 'criadaEm'>) => void
}

function RegraModal({ regra, onClose, onSave }: RegraModalProps) {
  const isEdit = !!regra

  const [nome,         setNome]         = useState(regra?.nome ?? '')
  const [campo,        setCampo]        = useState<RegraCampo>(regra?.campo ?? 'premioEstimado')
  const [operador,     setOperador]     = useState<RegraOperador>(regra?.operador ?? '>')
  const [valor,        setValor]        = useState(regra?.valor ?? '')
  const [acao,         setAcao]         = useState<RegraAcao>(regra?.acao ?? 'exigir_aprovacao_backoffice')
  const [agravoPercent, setAgravoPercent] = useState(String(regra?.agravoPercent ?? 10))
  const [prioridade,   setPrioridade]   = useState(String(regra?.prioridade ?? 50))
  const [ativa,        setAtiva]        = useState(regra?.ativa ?? true)
  const [errors,       setErrors]       = useState<Record<string, string>>({})

  function validate(): boolean {
    const e: Record<string, string> = {}
    if (!nome.trim())  e.nome  = 'Nome obrigatório'
    if (!valor.trim()) e.valor = 'Valor obrigatório'
    const p = Number(prioridade)
    if (isNaN(p) || p < 1 || p > 100) e.prioridade = 'Prioridade entre 1 e 100'
    if (acao === 'aplicar_agravo') {
      const ag = Number(agravoPercent)
      if (isNaN(ag) || ag <= 0 || ag > 200) e.agravo = 'Agravo entre 1% e 200%'
    }
    setErrors(e)
    return Object.keys(e).length === 0
  }

  function handleSave() {
    if (!validate()) return
    onSave({
      nome: nome.trim(),
      campo,
      operador,
      valor: valor.trim(),
      acao,
      agravoPercent: acao === 'aplicar_agravo' ? Number(agravoPercent) : undefined,
      prioridade: Number(prioridade),
      ativa,
    })
    onClose()
  }

  // Selectbox style helper
  const sel: React.CSSProperties = {
    width: '100%', padding: '0.625rem 0.75rem', borderRadius: 8,
    border: '1px solid #d1d5db', fontSize: 14, outline: 'none',
    background: '#fff', cursor: 'pointer', boxSizing: 'border-box',
  }
  const inp: React.CSSProperties = {
    ...sel, cursor: 'text',
  }
  const errStyle: React.CSSProperties = { fontSize: 11, color: '#dc2626', marginTop: 3 }

  return (
    <div
      style={{
        position: 'fixed', inset: 0, zIndex: 1000,
        background: 'rgba(0,0,0,0.45)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '1rem',
      }}
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <div style={{
        background: '#fff', borderRadius: 14, width: '100%', maxWidth: 560,
        boxShadow: '0 24px 64px rgba(0,0,0,0.22)',
        overflow: 'hidden', maxHeight: '90vh', display: 'flex', flexDirection: 'column',
      }}>
        {/* Header */}
        <div style={{
          padding: '1.25rem 1.5rem', borderBottom: '1px solid #e5e7eb',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          flexShrink: 0,
        }}>
          <div>
            <div style={{ fontWeight: 700, fontSize: 16, color: '#111827' }}>
              {isEdit ? 'Editar Regra' : 'Nova Regra de Subscrição'}
            </div>
            <div style={{ fontSize: 12, color: '#6b7280', marginTop: 2 }}>
              Define quando uma cotação exige ação especial na subscrição
            </div>
          </div>
          <button onClick={onClose} style={{ border: 'none', background: 'none', cursor: 'pointer', color: '#9ca3af', padding: 4 }}>
            <Icon name="x" size={20} />
          </button>
        </div>

        {/* Body */}
        <div style={{ padding: '1.5rem', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>

          {/* Nome */}
          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#374151', marginBottom: 6 }}>
              Nome da regra <span style={{ color: '#dc2626' }}>*</span>
            </label>
            <input
              type="text" value={nome} onChange={e => setNome(e.target.value)}
              placeholder="Ex: Aprovação manual acima de R$ 100k"
              style={{ ...inp, borderColor: errors.nome ? '#fca5a5' : '#d1d5db' }}
            />
            {errors.nome && <div style={errStyle}>{errors.nome}</div>}
          </div>

          {/* Bloco visual de condição */}
          <div style={{
            background: '#f8fafc', borderRadius: 10, padding: '1.25rem',
            border: '1px solid #e2e8f0',
          }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '1rem' }}>
              SE (condição)
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 140px 1fr', gap: '0.75rem', alignItems: 'start' }}>
              {/* Campo */}
              <div>
                <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: '#64748b', marginBottom: 4 }}>Campo</label>
                <select value={campo} onChange={e => setCampo(e.target.value as RegraCampo)} style={sel}>
                  {CAMPOS.map(c => (
                    <option key={c} value={c}>{CAMPO_LABELS[c]}</option>
                  ))}
                </select>
              </div>

              {/* Operador */}
              <div>
                <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: '#64748b', marginBottom: 4 }}>Operador</label>
                <select value={operador} onChange={e => setOperador(e.target.value as RegraOperador)} style={sel}>
                  {OPERADORES.map(op => (
                    <option key={op} value={op}>{OPERADOR_LABELS[op]}</option>
                  ))}
                </select>
              </div>

              {/* Valor */}
              <div>
                <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: '#64748b', marginBottom: 4 }}>Valor</label>
                <input
                  type="text" value={valor} onChange={e => setValor(e.target.value)}
                  placeholder={
                    campo === 'premioEstimado' ? 'Ex: 100000' :
                    campo === 'corretor.sinistralidade' ? 'Ex: 80' :
                    campo === 'segurado.tipo' ? 'PF ou PJ' :
                    campo === 'produto.ramo' ? 'Ex: carga_perigosa' : 'Valor'
                  }
                  style={{ ...inp, borderColor: errors.valor ? '#fca5a5' : '#d1d5db' }}
                />
                {errors.valor && <div style={errStyle}>{errors.valor}</div>}
              </div>
            </div>

            {/* Dica contextual */}
            {(campo === 'premioEstimado' || campo === 'apolice.lmi') && (
              <div style={{ fontSize: 11, color: '#64748b', marginTop: '0.75rem' }}>
                💡 Insira o valor em reais sem pontuação (ex: 100000 para R$ 100.000)
              </div>
            )}
            {campo === 'segurado.cnaeRisco' && (
              <div style={{ fontSize: 11, color: '#64748b', marginTop: '0.75rem' }}>
                💡 Valores possíveis: <code>baixo</code>, <code>medio</code>, <code>alto</code>
              </div>
            )}
          </div>

          {/* Bloco visual de ação */}
          <div style={{
            background: '#f8fafc', borderRadius: 10, padding: '1.25rem',
            border: '1px solid #e2e8f0',
          }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '1rem' }}>
              ENTÃO (ação)
            </div>

            <div>
              <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: '#64748b', marginBottom: 4 }}>Ação a executar</label>
              <select value={acao} onChange={e => setAcao(e.target.value as RegraAcao)} style={sel}>
                {ACOES.map(a => (
                  <option key={a} value={a}>{ACAO_LABELS[a]}</option>
                ))}
              </select>
            </div>

            {acao === 'aplicar_agravo' && (
              <div style={{ marginTop: '0.875rem' }}>
                <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: '#64748b', marginBottom: 4 }}>
                  Percentual de agravo (%)
                </label>
                <input
                  type="number" value={agravoPercent}
                  onChange={e => setAgravoPercent(e.target.value)}
                  min={1} max={200} step={1}
                  style={{ ...inp, maxWidth: 160, borderColor: errors.agravo ? '#fca5a5' : '#d1d5db' }}
                />
                {errors.agravo && <div style={errStyle}>{errors.agravo}</div>}
              </div>
            )}

            {/* Preview do badge de ação */}
            <div style={{ marginTop: '0.875rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{ fontSize: 11, color: '#64748b' }}>Preview:</span>
              <span style={{
                display: 'inline-flex', alignItems: 'center', gap: 5,
                padding: '3px 10px', borderRadius: 999,
                fontSize: 11, fontWeight: 700,
                background: ACAO_COLORS[acao].bg,
                color: ACAO_COLORS[acao].color,
              }}>
                {ACAO_LABELS[acao]}
                {acao === 'aplicar_agravo' && agravoPercent && ` +${agravoPercent}%`}
              </span>
            </div>
          </div>

          {/* Prioridade e status */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#374151', marginBottom: 6 }}>
                Prioridade (1–100)
              </label>
              <input
                type="number" value={prioridade}
                onChange={e => setPrioridade(e.target.value)}
                min={1} max={100} step={1}
                style={{ ...inp, borderColor: errors.prioridade ? '#fca5a5' : '#d1d5db' }}
              />
              {errors.prioridade && <div style={errStyle}>{errors.prioridade}</div>}
              <div style={{ fontSize: 11, color: '#9ca3af', marginTop: 4 }}>
                Menor número = maior prioridade de execução
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#374151', marginBottom: 6 }}>
                Status
              </label>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', paddingTop: '0.625rem' }}>
                <button
                  onClick={() => setAtiva(!ativa)}
                  style={{
                    position: 'relative', width: 48, height: 26, borderRadius: 13,
                    border: 'none', cursor: 'pointer', flexShrink: 0,
                    background: ativa ? 'var(--stg-sage)' : '#d1d5db',
                    transition: 'background .2s', padding: 0,
                  }}
                >
                  <span style={{
                    display: 'block', position: 'absolute',
                    top: 4, left: ativa ? 26 : 4,
                    width: 18, height: 18, borderRadius: 9,
                    background: '#fff', boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
                    transition: 'left .2s',
                  }} />
                </button>
                <span style={{ fontSize: 13, color: ativa ? '#166534' : '#6b7280', fontWeight: 600 }}>
                  {ativa ? 'Ativa' : 'Inativa'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div style={{
          padding: '1rem 1.5rem', borderTop: '1px solid #e5e7eb',
          display: 'flex', justifyContent: 'flex-end', gap: '0.75rem',
          flexShrink: 0,
        }}>
          <button onClick={onClose} style={{
            padding: '0.5rem 1.125rem', borderRadius: 8, border: '1px solid #d1d5db',
            background: '#fff', color: '#374151', fontSize: 13, cursor: 'pointer',
          }}>
            Cancelar
          </button>
          <button
            onClick={handleSave}
            style={{
              padding: '0.5rem 1.25rem', borderRadius: 8, border: 'none',
              background: 'var(--stg-navy)', color: '#fff',
              fontSize: 13, fontWeight: 600, cursor: 'pointer',
              display: 'flex', alignItems: 'center', gap: 6,
            }}
          >
            <Icon name="save" size={14} />
            {isEdit ? 'Salvar alterações' : 'Criar regra'}
          </button>
        </div>
      </div>
    </div>
  )
}

// ─── Modal de confirmação de remoção ──────────────────────────────────────────

function ConfirmDeleteModal({ regra, onClose, onConfirm }: {
  regra: Regra; onClose: () => void; onConfirm: () => void
}) {
  return (
    <div
      style={{
        position: 'fixed', inset: 0, zIndex: 1001,
        background: 'rgba(0,0,0,0.45)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '1rem',
      }}
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <div style={{
        background: '#fff', borderRadius: 12, width: '100%', maxWidth: 400,
        boxShadow: '0 20px 50px rgba(0,0,0,0.2)', padding: '1.5rem',
      }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem', marginBottom: '1.25rem' }}>
          <div style={{
            width: 40, height: 40, borderRadius: 10, background: '#fef2f2',
            display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
          }}>
            <Icon name="trash-2" size={18} color="#dc2626" />
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: 15, color: '#111827', marginBottom: 4 }}>
              Remover regra?
            </div>
            <div style={{ fontSize: 13, color: '#6b7280' }}>
              A regra <strong>"{regra.nome}"</strong> será removida permanentemente desta sessão.
              Esta ação não pode ser desfeita.
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
          <button onClick={onClose} style={{
            padding: '0.5rem 1rem', borderRadius: 8, border: '1px solid #d1d5db',
            background: '#fff', color: '#374151', fontSize: 13, cursor: 'pointer',
          }}>
            Cancelar
          </button>
          <button onClick={() => { onConfirm(); onClose() }} style={{
            padding: '0.5rem 1.125rem', borderRadius: 8, border: 'none',
            background: '#dc2626', color: '#fff',
            fontSize: 13, fontWeight: 600, cursor: 'pointer',
            display: 'flex', alignItems: 'center', gap: 6,
          }}>
            <Icon name="trash-2" size={14} /> Remover
          </button>
        </div>
      </div>
    </div>
  )
}

// ─── Row da tabela ────────────────────────────────────────────────────────────

function RegraRow({
  regra,
  onToggle,
  onEdit,
  onDelete,
}: {
  regra: Regra
  onToggle: () => void
  onEdit: () => void
  onDelete: () => void
}) {
  const acaoStyle = ACAO_COLORS[regra.acao]
  const prio = prioColor(regra.prioridade)

  return (
    <tr style={{
      borderBottom: '1px solid #f3f4f6',
      opacity: regra.ativa ? 1 : 0.55,
      background: regra.ativa ? 'transparent' : '#fafafa',
      transition: 'background 0.15s',
    }}>
      {/* Prioridade */}
      <td style={{ padding: '1rem', textAlign: 'center' }}>
        <span style={{
          display: 'inline-block', padding: '2px 8px',
          borderRadius: 6, fontSize: 12, fontWeight: 700,
          background: prio.bg, color: prio.color,
        }}>
          #{regra.prioridade}
        </span>
      </td>

      {/* Nome */}
      <td style={{ padding: '1rem' }}>
        <div style={{ fontWeight: 600, fontSize: 13, color: '#111827' }}>{regra.nome}</div>
        <div style={{ fontSize: 11, color: '#9ca3af', marginTop: 3 }}>
          ID: {regra.id} · criada em {new Date(regra.criadaEm).toLocaleDateString('pt-BR')}
        </div>
      </td>

      {/* Condição visual */}
      <td style={{ padding: '1rem' }}>
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: 4,
          background: '#f1f5f9', borderRadius: 8, padding: '4px 10px',
          fontSize: 12, color: '#334155', fontFamily: 'monospace',
        }}>
          <span style={{ color: '#64748b', fontWeight: 600 }}>{CAMPO_LABELS[regra.campo]}</span>
          <span style={{ color: '#0f172a', background: '#e2e8f0', padding: '0 6px', borderRadius: 4, fontWeight: 700 }}>
            {OPERADOR_LABELS[regra.operador]}
          </span>
          <span style={{ color: '#0f172a', fontWeight: 700 }}>
            {formatValor(regra.campo, regra.valor)}
          </span>
        </div>
      </td>

      {/* Ação */}
      <td style={{ padding: '1rem' }}>
        <span style={{
          display: 'inline-flex', alignItems: 'center', gap: 5,
          padding: '4px 10px', borderRadius: 999,
          fontSize: 11, fontWeight: 700,
          background: acaoStyle.bg, color: acaoStyle.color,
        }}>
          {ACAO_LABELS[regra.acao]}
          {regra.acao === 'aplicar_agravo' && regra.agravoPercent != null && ` +${regra.agravoPercent}%`}
        </span>
      </td>

      {/* Ativa toggle */}
      <td style={{ padding: '1rem' }}>
        <button
          onClick={onToggle}
          title={regra.ativa ? 'Clique para desativar' : 'Clique para ativar'}
          style={{
            position: 'relative', width: 44, height: 24, borderRadius: 12,
            border: 'none', cursor: 'pointer',
            background: regra.ativa ? 'var(--stg-sage, #4ade80)' : '#d1d5db',
            transition: 'background .2s', padding: 0,
          }}
        >
          <span style={{
            display: 'block', position: 'absolute',
            top: 3, left: regra.ativa ? 23 : 3,
            width: 18, height: 18, borderRadius: 9,
            background: '#fff', boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
            transition: 'left .2s',
          }} />
        </button>
      </td>

      {/* Ações */}
      <td style={{ padding: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <button
            onClick={onEdit}
            title="Editar regra"
            style={{
              border: 'none', background: 'none', cursor: 'pointer',
              color: '#9ca3af', padding: '4px 6px', borderRadius: 6,
              display: 'flex', alignItems: 'center',
              transition: 'color .15s',
            }}
            onMouseEnter={e => (e.currentTarget.style.color = 'var(--stg-navy, #1e3a5f)')}
            onMouseLeave={e => (e.currentTarget.style.color = '#9ca3af')}
          >
            <Icon name="edit" size={15} />
          </button>
          <button
            onClick={onDelete}
            title="Remover regra"
            style={{
              border: 'none', background: 'none', cursor: 'pointer',
              color: '#9ca3af', padding: '4px 6px', borderRadius: 6,
              display: 'flex', alignItems: 'center',
              transition: 'color .15s',
            }}
            onMouseEnter={e => (e.currentTarget.style.color = '#dc2626')}
            onMouseLeave={e => (e.currentTarget.style.color = '#9ca3af')}
          >
            <Icon name="trash-2" size={15} />
          </button>
        </div>
      </td>
    </tr>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function AdminRegras() {
  const { regras, add, update, toggle, remove } = useRegrasStore()
  const { user } = useAuth()
  const toast = useToast()
  const audit = useAuditLog()

  const [filterAcao,   setFilterAcao]   = useState<RegraAcao | 'todas'>('todas')
  const [filterAtiva,  setFilterAtiva]  = useState<'todas' | 'ativas' | 'inativas'>('todas')
  const [search,       setSearch]       = useState('')
  const [modalOpen,    setModalOpen]    = useState(false)
  const [editTarget,   setEditTarget]   = useState<Regra | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Regra | null>(null)

  // Filtros
  const filtered = regras
    .filter(r => filterAcao === 'todas' || r.acao === filterAcao)
    .filter(r => filterAtiva === 'todas' || (filterAtiva === 'ativas' ? r.ativa : !r.ativa))
    .filter(r => !search || r.nome.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => a.prioridade - b.prioridade)

  const totalAtivas = regras.filter(r => r.ativa).length

  function handleAdd(data: Omit<Regra, 'id' | 'criadaEm'>) {
    const nova = add(data)
    toast.success(`Regra "${nova.nome}" criada com sucesso`)
    audit.log(
      user?.id ?? '', user?.name ?? '', user?.role ?? 'admin',
      'regra.criar', 'regra', nova.nome, `Prioridade: ${nova.prioridade} · Ação: ${ACAO_LABELS[nova.acao]}`, nova.id
    )
  }

  function handleUpdate(id: string, data: Omit<Regra, 'id' | 'criadaEm'>) {
    update(id, data)
    toast.success(`Regra "${data.nome}" atualizada`)
    audit.log(
      user?.id ?? '', user?.name ?? '', user?.role ?? 'admin',
      'regra.editar', 'regra', data.nome, `Ação: ${ACAO_LABELS[data.acao]}`, id
    )
  }

  function handleToggle(regra: Regra) {
    toggle(regra.id)
    const novoEstado = !regra.ativa
    toast.success(`Regra "${regra.nome}" ${novoEstado ? 'ativada' : 'desativada'}`)
    audit.log(
      user?.id ?? '', user?.name ?? '', user?.role ?? 'admin',
      'regra.editar', 'regra', regra.nome, novoEstado ? 'Ativada' : 'Desativada', regra.id
    )
  }

  function handleDelete(regra: Regra) {
    remove(regra.id)
    toast.success(`Regra "${regra.nome}" removida`)
    audit.log(
      user?.id ?? '', user?.name ?? '', user?.role ?? 'admin',
      'regra.remover', 'regra', regra.nome, 'Regra removida pelo admin', regra.id
    )
  }

  return (
    <div className="app">
      <Sidebar />
      <div className="content">
        <Topbar crumbs={[{ label: 'Administração' }, { label: 'Regras de Subscrição' }]} />

        <div className="page">
          {/* Header */}
          <div style={{
            display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between',
            marginBottom: '1.5rem', gap: '1rem', flexWrap: 'wrap',
          }}>
            <div>
              <h1 style={{ fontSize: 22, fontWeight: 700, color: 'var(--stg-navy)', marginBottom: 6 }}>
                Regras de Subscrição
              </h1>
              <p style={{ fontSize: 14, color: '#6b7280', maxWidth: 560 }}>
                Regras determinam quando uma cotação precisa de aprovação manual, quando aplicar agravo
                ou quando recusar automaticamente. Menor prioridade = primeira a ser avaliada.
              </p>
            </div>
            <button
              onClick={() => { setEditTarget(null); setModalOpen(true) }}
              style={{
                padding: '0.625rem 1.125rem', borderRadius: 8, border: 'none',
                background: 'var(--stg-navy)', color: '#fff',
                fontSize: 13, fontWeight: 600, cursor: 'pointer',
                display: 'flex', alignItems: 'center', gap: 8,
                flexShrink: 0,
              }}
            >
              <Icon name="plus" size={16} /> Nova Regra
            </button>
          </div>

          {/* KPI strip */}
          <div style={{ display: 'flex', gap: '0.875rem', marginBottom: '1.25rem', flexWrap: 'wrap' }}>
            {[
              { label: 'Total de regras', value: regras.length, color: 'var(--stg-navy)' },
              { label: 'Regras ativas',   value: totalAtivas,    color: '#166534' },
              { label: 'Inativas',        value: regras.length - totalAtivas, color: '#9ca3af' },
            ].map(k => (
              <div key={k.label} style={{
                background: '#fff', borderRadius: 10, padding: '0.875rem 1.25rem',
                border: '1px solid #e5e7eb', display: 'flex', flexDirection: 'column', gap: 2,
              }}>
                <div style={{ fontSize: 22, fontWeight: 800, color: k.color }}>{k.value}</div>
                <div style={{ fontSize: 12, color: '#9ca3af' }}>{k.label}</div>
              </div>
            ))}
          </div>

          {/* Filtros */}
          <div style={{
            background: '#fff', borderRadius: 12, border: '1px solid #e5e7eb',
            padding: '0.875rem 1.25rem', marginBottom: '1.25rem',
            display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap',
          }}>
            {/* Busca */}
            <div style={{ position: 'relative', flexGrow: 1, minWidth: 200 }}>
              <Icon name="search" size={14} style={{
                position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)',
                color: '#9ca3af',
              }} />
              <input
                type="text" value={search} onChange={e => setSearch(e.target.value)}
                placeholder="Buscar por nome da regra..."
                style={{
                  width: '100%', paddingLeft: 32, paddingRight: '0.75rem',
                  paddingTop: '0.5rem', paddingBottom: '0.5rem',
                  borderRadius: 8, border: '1px solid #e5e7eb',
                  fontSize: 13, outline: 'none', boxSizing: 'border-box',
                }}
              />
            </div>

            {/* Filtro por ação */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ fontSize: 12, color: '#6b7280', whiteSpace: 'nowrap' }}>Ação:</span>
              <select
                value={filterAcao}
                onChange={e => setFilterAcao(e.target.value as RegraAcao | 'todas')}
                style={{
                  padding: '0.4rem 0.75rem', borderRadius: 8, border: '1px solid #e5e7eb',
                  fontSize: 12, outline: 'none', cursor: 'pointer', background: '#fff',
                }}
              >
                <option value="todas">Todas</option>
                {ACOES.map(a => <option key={a} value={a}>{ACAO_LABELS[a]}</option>)}
              </select>
            </div>

            {/* Filtro por status */}
            <div style={{ display: 'flex', gap: 6 }}>
              {(['todas', 'ativas', 'inativas'] as const).map(f => (
                <button key={f} onClick={() => setFilterAtiva(f)} style={{
                  padding: '0.35rem 0.75rem', borderRadius: 6, cursor: 'pointer', fontSize: 12,
                  border: filterAtiva === f ? 'none' : '1px solid #e5e7eb',
                  background: filterAtiva === f ? 'var(--stg-navy)' : '#fff',
                  color: filterAtiva === f ? '#fff' : '#6b7280',
                  fontWeight: filterAtiva === f ? 600 : 400,
                  transition: 'all .15s',
                }}>
                  {f.charAt(0).toUpperCase() + f.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {/* Tabela */}
          <div style={{
            background: '#fff', borderRadius: 12, border: '1px solid #e5e7eb',
            overflow: 'hidden',
          }}>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: '#f9fafb', borderBottom: '1px solid #e5e7eb' }}>
                    {['Prioridade', 'Nome da Regra', 'Condição', 'Ação', 'Ativa', ''].map(h => (
                      <th key={h} style={{
                        padding: '0.75rem 1rem',
                        textAlign: h === 'Prioridade' ? 'center' : 'left',
                        fontSize: 11, fontWeight: 600,
                        color: '#6b7280', textTransform: 'uppercase',
                        letterSpacing: '0.05em',
                        whiteSpace: 'nowrap',
                      }}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.length === 0 ? (
                    <tr>
                      <td colSpan={6} style={{
                        padding: '3rem', textAlign: 'center', color: '#9ca3af',
                      }}>
                        <div style={{ fontSize: 32, marginBottom: 8 }}>🔍</div>
                        <div style={{ fontWeight: 600, color: '#6b7280' }}>Nenhuma regra encontrada</div>
                        <div style={{ fontSize: 12, marginTop: 4 }}>
                          {search || filterAcao !== 'todas' || filterAtiva !== 'todas'
                            ? 'Tente ajustar os filtros'
                            : 'Crie sua primeira regra clicando em "Nova Regra"'}
                        </div>
                      </td>
                    </tr>
                  ) : (
                    filtered.map(r => (
                      <RegraRow
                        key={r.id}
                        regra={r}
                        onToggle={() => handleToggle(r)}
                        onEdit={() => { setEditTarget(r); setModalOpen(true) }}
                        onDelete={() => setDeleteTarget(r)}
                      />
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {filtered.length > 0 && (
              <div style={{
                padding: '0.75rem 1.25rem', borderTop: '1px solid #f3f4f6',
                fontSize: 12, color: '#9ca3af', display: 'flex', justifyContent: 'space-between',
              }}>
                <span>
                  Mostrando {filtered.length} de {regras.length} regra{regras.length !== 1 ? 's' : ''}
                </span>
                <span>Ordenado por prioridade (menor → maior)</span>
              </div>
            )}
          </div>

          {/* Legenda */}
          <div style={{
            marginTop: '1rem', display: 'flex', gap: '1.5rem', flexWrap: 'wrap',
            fontSize: 12, color: '#9ca3af',
          }}>
            {[
              { emoji: '🔴', text: 'Prioridade 1–10: crítica (avaliada primeiro)' },
              { emoji: '🟡', text: 'Prioridade 11–30: alta' },
              { emoji: '🟢', text: 'Prioridade 31–100: padrão' },
            ].map(l => (
              <span key={l.text}>{l.emoji} {l.text}</span>
            ))}
          </div>
        </div>
      </div>

      {/* Modal Nova/Editar Regra */}
      {modalOpen && (
        <RegraModal
          regra={editTarget}
          onClose={() => { setModalOpen(false); setEditTarget(null) }}
          onSave={data => {
            if (editTarget) {
              handleUpdate(editTarget.id, data)
            } else {
              handleAdd(data)
            }
          }}
        />
      )}

      {/* Modal confirmação de remoção */}
      {deleteTarget && (
        <ConfirmDeleteModal
          regra={deleteTarget}
          onClose={() => setDeleteTarget(null)}
          onConfirm={() => handleDelete(deleteTarget)}
        />
      )}
    </div>
  )
}
