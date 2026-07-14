import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { Topbar } from '../../components/layout/Topbar'
import { Icon } from '../../components/ui/Icon'
import { useUsuarios } from '../../hooks/queries/useUsuarios'
import { useCorretoras } from '../../hooks/queries/useCorretoras'
import { usuariosService, type CreateUsuarioDto } from '../../services/usuarios.service'
import { useToast } from '../../components/ToastProvider'
import { useAuth } from '../../contexts/AuthContext'
import { useAuditLog } from '../../stores/auditoria.store'
import { ROLE_PERMISSIONS } from '../../types/User'
import type { User, Role, Permission } from '../../types/User'

// ─── Constantes ───────────────────────────────────────────────────────────────

const ROLE_LABEL: Record<Role, string> = { corretor: 'Corretor', backoffice: 'Backoffice', admin: 'Admin' }
const ROLE_COLOR: Record<Role, { bg: string; color: string }> = {
  corretor:   { bg: '#eff6ff', color: '#1d4ed8' },
  backoffice: { bg: '#fef9c3', color: '#a16207' },
  admin:      { bg: '#fdf4ff', color: '#7e22ce' },
}

// Grupos de permissões para o drawer
const PERM_GROUPS: { label: string; perms: Permission[] }[] = [
  { label: 'Cotações', perms: ['cotacao.criar', 'cotacao.editar', 'cotacao.visualizar_proprias', 'cotacao.visualizar_todas', 'cotacao.aprovar', 'cotacao.recusar'] },
  { label: 'Apólices', perms: ['apolice.visualizar_proprias', 'apolice.visualizar_todas', 'apolice.emitir', 'apolice.cancelar'] },
  { label: 'Endossos', perms: ['endosso.solicitar', 'endosso.aprovar', 'endosso.recusar'] },
  { label: 'Sinistros', perms: ['sinistro.criar', 'sinistro.visualizar_proprios', 'sinistro.visualizar_todos', 'sinistro.aprovar', 'sinistro.negar', 'sinistro.pagar'] },
  { label: 'Segurados', perms: ['segurado.criar', 'segurado.gerenciar_proprios', 'segurado.gerenciar_todos'] },
  { label: 'Financeiro', perms: ['comissao.visualizar_propria', 'comissao.visualizar_todas', 'financeiro.visualizar', 'financeiro.gerenciar'] },
  { label: 'Subscrição / Relatórios', perms: ['subscricao.ver_fila', 'subscricao.gerenciar', 'relatorio.operacional', 'relatorio.gerencial'] },
  { label: 'Corretoras', perms: ['corretora.visualizar', 'corretora.gerenciar'] },
  { label: 'Administração', perms: ['usuario.gerenciar', 'produto.gerenciar', 'regra.configurar', 'auditoria.ver'] },
]

// ─── Drawer de permissões ─────────────────────────────────────────────────────

function PermissionsDrawer({ user, onClose }: { user: User; onClose: () => void }) {
  const queryClient = useQueryClient()
  const toast  = useToast()
  const { user: me } = useAuth()
  const audit  = useAuditLog()

  const [perms, setPerms] = useState<Set<Permission>>(new Set(user.permissions))
  const [role, setRole]   = useState<Role>(user.role)
  const [saving, setSaving] = useState(false)

  function togglePerm(p: Permission) {
    setPerms(prev => {
      const next = new Set(prev)
      next.has(p) ? next.delete(p) : next.add(p)
      return next
    })
  }

  function applyRoleDefaults(r: Role) {
    setRole(r)
    setPerms(new Set(ROLE_PERMISSIONS[r]))
  }

  async function handleSave() {
    setSaving(true)
    try {
      if (role !== user.role) {
        await usuariosService.update(user.id, { role })
      }
      await usuariosService.updatePermissions(user.id, Array.from(perms))
      await queryClient.invalidateQueries({ queryKey: ['usuarios'] })
      audit.log(me!.id, me!.name, me!.role, 'usuario.permissao', 'Usuário',
        `Usuário: ${user.name}`, `Role: ${role} | ${perms.size} permissões`, user.id)
      toast.success('Permissões atualizadas com sucesso!')
      onClose()
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : 'Erro ao salvar permissões')
    } finally { setSaving(false) }
  }

  return (
    <>
      {/* Overlay */}
      <div
        onClick={onClose}
        style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.3)', zIndex: 1999 }}
      />

      {/* Drawer */}
      <div style={{
        position: 'fixed', top: 0, right: 0, bottom: 0, width: 440,
        background: '#fff', zIndex: 2000, boxShadow: '-8px 0 32px rgba(0,0,0,0.12)',
        display: 'flex', flexDirection: 'column',
      }}>
        {/* Header */}
        <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid #f3f4f6', display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{
            width: 38, height: 38, borderRadius: '50%',
            background: ROLE_COLOR[role].bg, color: ROLE_COLOR[role].color,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontWeight: 700, fontSize: 13,
          }}>
            {user.initials}
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 700, fontSize: 15 }}>{user.name}</div>
            <div style={{ fontSize: 12, color: '#6b7280' }}>{user.email}</div>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af' }}>
            <Icon name="x" size={18} />
          </button>
        </div>

        {/* Role selector */}
        <div style={{ padding: '1rem 1.5rem', borderBottom: '1px solid #f3f4f6' }}>
          <label style={{ fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 6 }}>Role</label>
          <div style={{ display: 'flex', gap: 6 }}>
            {(['corretor', 'backoffice', 'admin'] as Role[]).map(r => (
              <button
                key={r}
                onClick={() => applyRoleDefaults(r)}
                style={{
                  flex: 1, padding: '6px 0', border: `2px solid ${role === r ? ROLE_COLOR[r].color : '#e5e7eb'}`,
                  background: role === r ? ROLE_COLOR[r].bg : 'transparent',
                  color: role === r ? ROLE_COLOR[r].color : '#374151',
                  borderRadius: 8, cursor: 'pointer', fontSize: 13, fontWeight: role === r ? 700 : 500,
                }}
              >
                {ROLE_LABEL[r]}
              </button>
            ))}
          </div>
          <div style={{ fontSize: 11, color: '#9ca3af', marginTop: 6 }}>
            Trocar o role aplica as permissões padrão. Você pode ajustar individualmente abaixo.
          </div>
        </div>

        {/* Lista de permissões */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '0.5rem 1.5rem' }}>
          {PERM_GROUPS.map(group => (
            <div key={group.label} style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.06em', margin: '12px 0 6px' }}>
                {group.label}
              </div>
              {group.perms.map(p => (
                <label key={p} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '5px 0', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={perms.has(p)}
                    onChange={() => togglePerm(p)}
                    style={{ width: 15, height: 15 }}
                  />
                  <span style={{ fontSize: 13 }}>{p}</span>
                </label>
              ))}
            </div>
          ))}
        </div>

        {/* Footer */}
        <div style={{ padding: '1rem 1.5rem', borderTop: '1px solid #f3f4f6', display: 'flex', gap: 8 }}>
          <button className="btn btn--ghost" style={{ flex: 1 }} onClick={onClose} disabled={saving}>
            Cancelar
          </button>
          <button className="btn btn--primary" style={{ flex: 1 }} onClick={handleSave} disabled={saving}>
            {saving ? 'Salvando…' : 'Salvar Permissões'}
          </button>
        </div>
      </div>
    </>
  )
}

// ─── Modal novo usuário ───────────────────────────────────────────────────────

function NovoUsuarioModal({ onClose }: { onClose: () => void }) {
  const queryClient = useQueryClient()
  const toast = useToast()
  const { user: me } = useAuth()
  const audit = useAuditLog()
  const { data: corretoras = [] } = useCorretoras()

  const [form, setForm] = useState({
    name: '', email: '', role: 'corretor' as Role, corretoraId: '',
  })
  const [saving, setSaving] = useState(false)

  function upd(k: string, v: string) { setForm(prev => ({ ...prev, [k]: v })) }

  async function handleSave() {
    if (!form.name || !form.email || !form.corretoraId) {
      toast.error('Nome, e-mail e corretora são obrigatórios')
      return
    }
    setSaving(true)
    try {
      const corretora = corretoras.find(c => c.id === form.corretoraId)
      const dto: CreateUsuarioDto = {
        name: form.name,
        email: form.email,
        role: form.role,
        corretoraId: form.corretoraId,
        corretoraName: corretora?.razaoSocial ?? form.corretoraId,
        ativo: true,
      }
      const newUser = await usuariosService.create(dto)
      await queryClient.invalidateQueries({ queryKey: ['usuarios'] })
      audit.log(me!.id, me!.name, me!.role, 'usuario.criar', 'Usuário',
        `Usuário: ${newUser.name}`, `Role: ${form.role} | Corretora: ${corretora?.razaoSocial}`, newUser.id)
      toast.success(`Usuário ${newUser.name} criado com sucesso!`)
      onClose()
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : 'Erro ao criar usuário')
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
        width: 480, maxWidth: '90vw', boxShadow: '0 24px 64px rgba(0,0,0,0.18)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
          <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>Novo Usuário</h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af' }}>
            <Icon name="x" size={18} />
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {[
            { key: 'name',  label: 'Nome completo *', type: 'text' },
            { key: 'email', label: 'E-mail *',         type: 'email' },
          ].map(({ key, label, type }) => (
            <div key={key}>
              <label style={{ fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 4 }}>{label}</label>
              <input
                className="input" type={type}
                value={form[key as 'name' | 'email']}
                onChange={e => upd(key, e.target.value)}
                style={{ width: '100%' }}
              />
            </div>
          ))}

          <div>
            <label style={{ fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 4 }}>Role *</label>
            <select
              className="input"
              value={form.role}
              onChange={e => upd('role', e.target.value)}
              style={{ width: '100%' }}
            >
              {(['corretor', 'backoffice', 'admin'] as Role[]).map(r => (
                <option key={r} value={r}>{ROLE_LABEL[r]}</option>
              ))}
            </select>
          </div>

          <div>
            <label style={{ fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 4 }}>Corretora *</label>
            <select
              className="input"
              value={form.corretoraId}
              onChange={e => upd('corretoraId', e.target.value)}
              style={{ width: '100%' }}
            >
              <option value="">Selecione…</option>
              {corretoras.map(c => (
                <option key={c.id} value={c.id}>{c.razaoSocial}</option>
              ))}
            </select>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 8, marginTop: 20, justifyContent: 'flex-end' }}>
          <button className="btn btn--ghost btn--sm" onClick={onClose} disabled={saving}>Cancelar</button>
          <button className="btn btn--primary btn--sm" onClick={handleSave} disabled={saving}>
            {saving ? 'Criando…' : 'Criar Usuário'}
          </button>
        </div>
      </div>
    </div>
  )
}

// ─── Componente principal ─────────────────────────────────────────────────────

export default function AdminUsuarios() {
  const queryClient = useQueryClient()
  const toast = useToast()
  const { user: me } = useAuth()
  const audit = useAuditLog()

  const { data: usuarios = [], isLoading } = useUsuarios()
  const [drawerUser, setDrawerUser] = useState<User | null>(null)
  const [showNew, setShowNew]       = useState(false)
  const [toggling, setToggling]     = useState<string | null>(null)
  const [search, setSearch]         = useState('')

  const lista = search
    ? usuarios.filter(u => u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase()))
    : usuarios

  async function handleToggle(u: User) {
    setToggling(u.id)
    try {
      await usuariosService.toggleAtivo(u.id)
      await queryClient.invalidateQueries({ queryKey: ['usuarios'] })
      audit.log(me!.id, me!.name, me!.role, 'usuario.desativar', 'Usuário', `Usuário: ${u.name}`, undefined, u.id)
      toast.success('Status do usuário alterado.')
    } catch { toast.error('Erro ao alterar status.') }
    finally { setToggling(null) }
  }

  return (
    <div className="page">
      <Topbar
        crumbs={[
          { label: 'Administração', to: '/admin/usuarios' },
          { label: 'Usuários' },
        ]}
        actions={
          <button className="btn btn--primary btn--sm" onClick={() => setShowNew(true)}>
            <Icon name="plus" size={14} /> Novo Usuário
          </button>
        }
      />

      <div className="content">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
          <h1 className="page__title" style={{ margin: 0 }}>Gestão de Usuários</h1>
          <input
            className="input"
            placeholder="Buscar por nome ou e-mail…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ width: 260 }}
          />
        </div>

        {isLoading ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: '#9ca3af' }}>Carregando…</div>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Nome</th>
                  <th>E-mail</th>
                  <th>Role</th>
                  <th>Corretora</th>
                  <th style={{ textAlign: 'center' }}>Permissões</th>
                  <th style={{ width: 180 }}>Ações</th>
                </tr>
              </thead>
              <tbody>
                {lista.map(u => {
                  const rc = ROLE_COLOR[u.role]
                  return (
                    <tr key={u.id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <div style={{
                            width: 32, height: 32, borderRadius: '50%', flexShrink: 0,
                            background: rc.bg, color: rc.color,
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontWeight: 700, fontSize: 12,
                          }}>
                            {u.initials}
                          </div>
                          <div>
                            <div style={{ fontWeight: 600, fontSize: 13 }}>{u.name}</div>
                          </div>
                        </div>
                      </td>
                      <td style={{ fontSize: 12, color: '#6b7280' }}>{u.email}</td>
                      <td>
                        <span style={{
                          padding: '3px 10px', borderRadius: 999, fontSize: 11, fontWeight: 700,
                          background: rc.bg, color: rc.color,
                        }}>
                          {ROLE_LABEL[u.role]}
                        </span>
                      </td>
                      <td style={{ fontSize: 12, color: '#6b7280' }}>
                        {u.corretora.nome}
                      </td>
                      <td style={{ textAlign: 'center', fontSize: 13, color: '#6b7280' }}>
                        {u.permissions.length}
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button
                            className="btn btn--ghost btn--sm"
                            onClick={() => setDrawerUser(u)}
                          >
                            <Icon name="settings" size={12} /> Permissões
                          </button>
                          <button
                            className="btn btn--ghost btn--sm"
                            disabled={toggling === u.id}
                            onClick={() => handleToggle(u)}
                            style={{ color: '#9ca3af', fontSize: 11 }}
                          >
                            {toggling === u.id ? '…' : 'Desativar'}
                          </button>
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

      {drawerUser && (
        <PermissionsDrawer user={drawerUser} onClose={() => setDrawerUser(null)} />
      )}

      {showNew && (
        <NovoUsuarioModal onClose={() => setShowNew(false)} />
      )}
    </div>
  )
}
