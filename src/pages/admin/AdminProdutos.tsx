import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { Topbar } from '../../components/layout/Topbar'
import { Icon } from '../../components/ui/Icon'
import { useProdutos, useProduto } from '../../hooks/queries/useProdutos'
import { produtosService, type CreateProdutoDto } from '../../services/produtos.service'
import { useToast } from '../../components/ToastProvider'
import { useAuth } from '../../contexts/AuthContext'
import { useAuditLog } from '../../stores/auditoria.store'
import type { Produto, CoberturaTipo, RamoProduto } from '../../types/Produto'

// ─── Constantes ───────────────────────────────────────────────────────────────

const RAMOS: RamoProduto[] = ['RC Ambiental', 'Transportes', 'Vida', 'AP', 'D&O', 'Riscos Operacionais']

const TODAS_COBERTURAS: CoberturaTipo[] = [
  'Danos Materiais', 'Danos Corporais', 'Danos Morais', 'Lucros Cessantes',
  'RC Cruzada', 'Roubo', 'Avaria', 'Desaparecimento', 'Transbordo',
  'Acidente Pessoal', 'Morte Acidental', 'Invalidez Permanente',
  'Despesas Médicas', 'Poluição Gradual', 'Remediação',
]

// ─── Modal novo produto ───────────────────────────────────────────────────────

function NovoProdutoModal({ onClose }: { onClose: () => void }) {
  const queryClient = useQueryClient()
  const toast  = useToast()
  const { user: me } = useAuth()
  const audit  = useAuditLog()

  const [form, setForm] = useState({
    codigo: '', nome: '', ramo: 'RC Ambiental' as RamoProduto, descricao: '',
  })
  const [coberturas, setCoberturas] = useState<Set<CoberturaTipo>>(new Set())
  const [saving, setSaving] = useState(false)

  function toggleCob(c: CoberturaTipo) {
    setCoberturas(prev => {
      const next = new Set(prev); next.has(c) ? next.delete(c) : next.add(c); return next
    })
  }

  async function handleSave() {
    if (!form.codigo || !form.nome) { toast.error('Código e nome são obrigatórios'); return }
    setSaving(true)
    try {
      const dto: CreateProdutoDto = {
        codigo: form.codigo, nome: form.nome, ramo: form.ramo,
        descricao: form.descricao || undefined,
        coberturasTipos: Array.from(coberturas),
      }
      const p = await produtosService.create(dto)
      await queryClient.invalidateQueries({ queryKey: ['produtos'] })
      audit.log(me!.id, me!.name, me!.role, 'produto.criar', 'Produto',
        `Produto: ${p.nome}`, `Ramo: ${p.ramo}`, p.id)
      toast.success(`Produto "${p.nome}" criado!`)
      onClose()
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : 'Erro ao criar produto')
    } finally { setSaving(false) }
  }

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 2000, background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ background: '#fff', borderRadius: 16, padding: '1.5rem', width: 540, maxWidth: '90vw', boxShadow: '0 24px 64px rgba(0,0,0,0.18)', maxHeight: '90vh', overflowY: 'auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
          <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>Novo Produto</h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af' }}>
            <Icon name="x" size={18} />
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 12 }}>
          <div>
            <label style={{ fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 4 }}>Código *</label>
            <input className="input" value={form.codigo} onChange={e => setForm(p => ({ ...p, codigo: e.target.value }))} style={{ width: '100%' }} />
          </div>
          <div>
            <label style={{ fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 4 }}>Nome *</label>
            <input className="input" value={form.nome} onChange={e => setForm(p => ({ ...p, nome: e.target.value }))} style={{ width: '100%' }} />
          </div>
          <div style={{ gridColumn: 'span 2' }}>
            <label style={{ fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 4 }}>Ramo</label>
            <select className="input" value={form.ramo} onChange={e => setForm(p => ({ ...p, ramo: e.target.value as RamoProduto }))} style={{ width: '100%' }}>
              {RAMOS.map(r => <option key={r}>{r}</option>)}
            </select>
          </div>
          <div style={{ gridColumn: 'span 2' }}>
            <label style={{ fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 4 }}>Descrição</label>
            <textarea className="input" value={form.descricao} onChange={e => setForm(p => ({ ...p, descricao: e.target.value }))} rows={2} style={{ width: '100%', resize: 'vertical' }} />
          </div>
        </div>

        <div style={{ marginTop: 16 }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: '#374151', marginBottom: 8 }}>Coberturas iniciais</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {TODAS_COBERTURAS.map(c => (
              <label key={c} style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, cursor: 'pointer',
                padding: '3px 8px', borderRadius: 6,
                background: coberturas.has(c) ? '#eff6ff' : '#f9fafb',
                border: `1px solid ${coberturas.has(c) ? '#3b82f6' : '#e5e7eb'}`,
              }}>
                <input type="checkbox" checked={coberturas.has(c)} onChange={() => toggleCob(c)} style={{ width: 12, height: 12 }} />
                {c}
              </label>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', gap: 8, marginTop: 20, justifyContent: 'flex-end' }}>
          <button className="btn btn--ghost btn--sm" onClick={onClose} disabled={saving}>Cancelar</button>
          <button className="btn btn--primary btn--sm" onClick={handleSave} disabled={saving}>
            {saving ? 'Criando…' : 'Criar Produto'}
          </button>
        </div>
      </div>
    </div>
  )
}

// ─── Detalhe inline (painel lateral) ─────────────────────────────────────────

function ProdutoDetalhePanel({ produto, onClose }: { produto: Produto; onClose: () => void }) {
  const queryClient = useQueryClient()
  const toast  = useToast()
  const { user: me } = useAuth()
  const audit  = useAuditLog()
  const [tab, setTab] = useState<'dados' | 'coberturas' | 'franquias'>('dados')
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({ nome: produto.nome, descricao: produto.descricao ?? '', ramo: produto.ramo })

  async function handleSaveDados() {
    setSaving(true)
    try {
      await produtosService.update(produto.id, { nome: form.nome, descricao: form.descricao, ramo: form.ramo })
      await queryClient.invalidateQueries({ queryKey: ['produtos'] })
      audit.log(me!.id, me!.name, me!.role, 'produto.editar', 'Produto', `Produto: ${produto.nome}`, undefined, produto.id)
      toast.success('Produto atualizado!')
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : 'Erro ao salvar')
    } finally { setSaving(false) }
  }

  async function addCob(c: CoberturaTipo) {
    await produtosService.addCobertura(produto.id, c)
    await queryClient.invalidateQueries({ queryKey: ['produtos'] })
    audit.log(me!.id, me!.name, me!.role, 'produto.cobertura', 'Produto', `Produto: ${produto.nome}`, `Adicionada: ${c}`, produto.id)
    toast.success(`Cobertura "${c}" adicionada!`)
  }

  async function removeCob(c: CoberturaTipo) {
    await produtosService.removeCobertura(produto.id, c)
    await queryClient.invalidateQueries({ queryKey: ['produtos'] })
    toast.success(`Cobertura "${c}" removida.`)
  }

  const disponiveis = TODAS_COBERTURAS.filter(c => !produto.coberturasTipos.includes(c))

  return (
    <>
      <div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.3)', zIndex: 1999 }} />
      <div style={{
        position: 'fixed', top: 0, right: 0, bottom: 0, width: 480,
        background: '#fff', zIndex: 2000, boxShadow: '-8px 0 32px rgba(0,0,0,0.12)',
        display: 'flex', flexDirection: 'column',
      }}>
        <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid #f3f4f6', display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 700, fontSize: 15 }}>{produto.nome}</div>
            <div style={{ fontSize: 12, color: '#6b7280' }}>{produto.codigo} · {produto.ramo}</div>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af' }}>
            <Icon name="x" size={18} />
          </button>
        </div>

        <div style={{ display: 'flex', gap: 4, padding: '0.75rem 1.5rem', borderBottom: '1px solid #f3f4f6' }}>
          {(['dados', 'coberturas', 'franquias'] as const).map(t => (
            <button key={t} onClick={() => setTab(t)} className={`btn btn--sm ${tab === t ? 'btn--primary' : 'btn--ghost'}`}>
              {{ dados: 'Dados', coberturas: 'Coberturas', franquias: 'Franquias' }[t]}
            </button>
          ))}
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: '1rem 1.5rem' }}>
          {tab === 'dados' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {[
                { key: 'nome', label: 'Nome' },
                { key: 'descricao', label: 'Descrição' },
              ].map(({ key, label }) => (
                <div key={key}>
                  <label style={{ fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 4 }}>{label}</label>
                  <input className="input" value={form[key as 'nome' | 'descricao']} onChange={e => setForm(p => ({ ...p, [key]: e.target.value }))} style={{ width: '100%' }} />
                </div>
              ))}
              <div>
                <label style={{ fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 4 }}>Ramo</label>
                <select className="input" value={form.ramo} onChange={e => setForm(p => ({ ...p, ramo: e.target.value as RamoProduto }))} style={{ width: '100%' }}>
                  {RAMOS.map(r => <option key={r}>{r}</option>)}
                </select>
              </div>
              <button className="btn btn--primary btn--sm" onClick={handleSaveDados} disabled={saving} style={{ alignSelf: 'flex-start' }}>
                {saving ? 'Salvando…' : 'Salvar'}
              </button>
            </div>
          )}

          {tab === 'coberturas' && (
            <div>
              <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 12 }}>Coberturas ativas ({produto.coberturasTipos.length})</div>
              {produto.coberturasTipos.map(c => (
                <div key={c} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '7px 0', borderBottom: '1px solid #f3f4f6' }}>
                  <span style={{ fontSize: 13 }}>{c}</span>
                  <button
                    className="btn btn--ghost btn--sm"
                    style={{ color: '#ef4444', fontSize: 11 }}
                    onClick={() => removeCob(c)}
                  >
                    Remover
                  </button>
                </div>
              ))}
              {disponiveis.length > 0 && (
                <>
                  <div style={{ fontWeight: 700, fontSize: 13, margin: '16px 0 8px', color: '#6b7280' }}>Adicionar cobertura</div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {disponiveis.map(c => (
                      <button key={c} className="btn btn--ghost btn--sm" style={{ fontSize: 11 }} onClick={() => addCob(c)}>
                        + {c}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}

          {tab === 'franquias' && (
            <div>
              <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 12 }}>Franquia padrão</div>
              <div style={{ fontSize: 13, color: '#6b7280', marginBottom: 12 }}>
                Define o valor de franquia padrão aplicado nos sinistros deste produto.
              </div>
              <label style={{ fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 4 }}>Franquia padrão (R$)</label>
              <input className="input" type="number" defaultValue="5000" style={{ width: '100%' }} />
              <button className="btn btn--primary btn--sm" style={{ marginTop: 12 }} onClick={() => toast.success('Franquia salva (mock).')}>
                Salvar
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  )
}

// ─── Página principal ─────────────────────────────────────────────────────────

export default function AdminProdutos() {
  const { data: produtos = [], isLoading } = useProdutos(false)
  const [showNew, setShowNew]   = useState(false)
  const [selected, setSelected] = useState<Produto | null>(null)

  return (
    <div className="page">
      <Topbar
        crumbs={[{ label: 'Administração' }, { label: 'Produtos' }]}
        actions={
          <button className="btn btn--primary btn--sm" onClick={() => setShowNew(true)}>
            <Icon name="plus" size={14} /> Novo Produto
          </button>
        }
      />

      <div className="content">
        <h1 className="page__title">Produtos e Coberturas</h1>

        {isLoading ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: '#9ca3af' }}>Carregando…</div>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Código</th>
                  <th>Nome</th>
                  <th>Ramo</th>
                  <th style={{ textAlign: 'center' }}>Coberturas</th>
                  <th style={{ textAlign: 'center' }}>Status</th>
                  <th style={{ width: 120 }}>Ações</th>
                </tr>
              </thead>
              <tbody>
                {produtos.map(p => (
                  <tr key={p.id} style={{ cursor: 'pointer' }} onClick={() => setSelected(p)}>
                    <td style={{ fontFamily: 'monospace', fontSize: 12, fontWeight: 700 }}>{p.codigo}</td>
                    <td style={{ fontWeight: 600 }}>{p.nome}</td>
                    <td>
                      <span className="badge badge--slate" style={{ fontSize: 11 }}>{p.ramo}</span>
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <span style={{ fontWeight: 700 }}>{p.coberturasTipos.length}</span>
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <span className={`badge ${p.ativo ? 'badge--sage' : 'badge--coral'}`}>
                        <span className="badge__dot" /> {p.ativo ? 'Ativo' : 'Inativo'}
                      </span>
                    </td>
                    <td onClick={e => e.stopPropagation()}>
                      <button className="btn btn--ghost btn--sm" onClick={() => setSelected(p)}>
                        Editar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showNew   && <NovoProdutoModal     onClose={() => setShowNew(false)} />}
      {selected  && <ProdutoDetalhePanel produto={selected} onClose={() => setSelected(null)} />}
    </div>
  )
}
