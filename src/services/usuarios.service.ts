import type { User, Permission, Role } from '../types/User'
import { ROLE_PERMISSIONS } from '../types/User'
import { MOCK_USERS } from '../mocks'
import { delay, NotFoundError } from './_base'
import { eventBus } from './events/eventBus'

export interface UsuariosFiltros {
  role?: User['role']
  corretoraId?: string
  search?: string
}

export interface CreateUsuarioDto {
  name: string
  email: string
  role: Role
  corretoraId: string
  corretoraName: string
  ativo?: boolean
}

// ─── Runtime store ────────────────────────────────────────────────────────────
const _runtimeUsuarios: User[] = []

function getAll(): User[] {
  return [...MOCK_USERS, ..._runtimeUsuarios]
}

function patchUser(id: string, patch: Partial<User>): User {
  const ri = _runtimeUsuarios.findIndex(u => u.id === id)
  if (ri >= 0) { _runtimeUsuarios[ri] = { ..._runtimeUsuarios[ri], ...patch }; return _runtimeUsuarios[ri] }
  const mi = (MOCK_USERS as User[]).findIndex(u => u.id === id)
  if (mi < 0) throw new NotFoundError('Usuário', id)
  ;(MOCK_USERS as User[])[mi] = { ...(MOCK_USERS as User[])[mi], ...patch }
  return (MOCK_USERS as User[])[mi]
}

function getAuthUser(): { id: string; name: string } {
  try {
    const stored = localStorage.getItem('stg-auth')
    if (stored) {
      const user = JSON.parse(stored)?.state?.user
      return { id: user?.id ?? 'sistema', name: user?.name ?? 'Sistema' }
    }
  } catch { /* */ }
  return { id: 'sistema', name: 'Sistema' }
}

export const usuariosService = {
  async listUsuarios(filtros?: UsuariosFiltros): Promise<User[]> {
    await delay()
    let result = getAll()

    if (filtros?.role)        result = result.filter(u => u.role === filtros.role)
    if (filtros?.corretoraId) result = result.filter(u => u.corretora.id === filtros.corretoraId)
    if (filtros?.search) {
      const q = filtros.search.toLowerCase()
      result = result.filter(u =>
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q),
      )
    }

    return result.sort((a, b) => a.name.localeCompare(b.name))
  },

  async getUsuario(id: string): Promise<User> {
    await delay()
    const found = getAll().find(u => u.id === id)
    if (!found) throw new NotFoundError('Usuário', id)
    return found
  },

  async getByRole(role: Role): Promise<User[]> {
    await delay()
    return getAll().filter(u => u.role === role)
  },

  async create(dto: CreateUsuarioDto): Promise<User> {
    await delay(400)
    const seq = getAll().length + 1
    const newUser: User = {
      id: `usr-new-${seq}-${Date.now()}`,
      name: dto.name,
      email: dto.email,
      role: dto.role,
      permissions: [...ROLE_PERMISSIONS[dto.role]],
      initials: dto.name.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase(),
      corretora: {
        id: dto.corretoraId,
        nome: dto.corretoraName,
        cnpj: '00.000.000/0001-00',
        susep: '00.0000.00',
      },
    }
    _runtimeUsuarios.push(newUser)

    const auth = getAuthUser()
    void eventBus.emit(
      'usuario.criado',
      {
        usuarioId: newUser.id,
        usuarioNome: newUser.name,
        usuarioEmail: newUser.email,
        role: newUser.role,
        corretoraId: dto.corretoraId,
        corretoraNome: dto.corretoraName,
        criadoPor: auth.id,
        criadoPorNome: auth.name,
      },
      { tipo: 'usuario', id: newUser.id },
      auth.id,
    )

    return newUser
  },

  async update(id: string, dados: Partial<Pick<User, 'name' | 'email' | 'role'>>): Promise<User> {
    await delay(300)
    return patchUser(id, dados)
  },

  async updatePermissions(id: string, permissions: Permission[]): Promise<User> {
    await delay(300)
    const user = getAll().find(u => u.id === id)
    if (!user) throw new NotFoundError('Usuário', id)

    const auth = getAuthUser()
    void eventBus.emit(
      'permissao.alterada',
      {
        usuarioId: id,
        usuarioNome: user.name,
        permissoesAntes: user.permissions,
        permissoesDepois: permissions,
        alteradoPor: auth.id,
        alteradoPorNome: auth.name,
      },
      { tipo: 'usuario', id },
      auth.id,
    )

    return patchUser(id, { permissions })
  },

  async toggleAtivo(id: string): Promise<User> {
    await delay(200)
    const u = getAll().find(x => x.id === id)
    if (!u) throw new NotFoundError('Usuário', id)

    const auth = getAuthUser()
    void eventBus.emit(
      'usuario.desativado',
      {
        usuarioId: id,
        usuarioNome: u.name,
        usuarioEmail: u.email,
        role: u.role,
        desativadoPor: auth.id,
        desativadoPorNome: auth.name,
      },
      { tipo: 'usuario', id },
      auth.id,
    )

    return u
  },
}
