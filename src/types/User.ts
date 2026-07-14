// ─── User, Role & Permissions ────────────────────────────────────────────────

export type Role = 'corretor' | 'backoffice' | 'admin'

/** Todas as permissões granulares do sistema */
export type Permission =
  // Cotação
  | 'cotacao.criar'
  | 'cotacao.editar'
  | 'cotacao.visualizar_proprias'
  | 'cotacao.visualizar_todas'
  | 'cotacao.aprovar'
  | 'cotacao.recusar'
  // Apólice
  | 'apolice.visualizar_proprias'
  | 'apolice.visualizar_todas'
  | 'apolice.emitir'
  | 'apolice.cancelar'
  // Sinistro
  | 'sinistro.criar'
  | 'sinistro.visualizar_proprios'
  | 'sinistro.visualizar_todos'
  | 'sinistro.aprovar'
  | 'sinistro.negar'
  | 'sinistro.pagar'
  // Endosso
  | 'endosso.solicitar'
  | 'endosso.aprovar'
  | 'endosso.recusar'
  // Segurado
  | 'segurado.criar'
  | 'segurado.gerenciar_proprios'
  | 'segurado.gerenciar_todos'
  // Comissão / Financeiro
  | 'comissao.visualizar_propria'
  | 'comissao.visualizar_todas'
  | 'financeiro.visualizar'
  | 'financeiro.gerenciar'
  // Subscrição
  | 'subscricao.ver_fila'
  | 'subscricao.gerenciar'
  // Relatórios
  | 'relatorio.operacional'
  | 'relatorio.gerencial'
  // Corretoras
  | 'corretora.visualizar'
  | 'corretora.gerenciar'
  // Usuários / Admin
  | 'usuario.gerenciar'
  | 'produto.gerenciar'
  | 'regra.configurar'
  | 'auditoria.ver'

export interface Corretora {
  readonly id: string
  readonly nome: string
  readonly cnpj: string
  readonly susep: string
  readonly logo?: string
}

export interface User {
  readonly id: string
  readonly name: string
  readonly email: string
  readonly role: Role
  readonly permissions: readonly Permission[]
  readonly corretora: Corretora
  readonly initials: string
  readonly avatarUrl?: string
}

/** Mapa de permissões padrão por role */
export const ROLE_PERMISSIONS: Record<Role, readonly Permission[]> = {
  corretor: [
    'cotacao.criar',
    'cotacao.editar',
    'cotacao.visualizar_proprias',
    'apolice.visualizar_proprias',
    'apolice.emitir',
    'sinistro.criar',
    'sinistro.visualizar_proprios',
    'endosso.solicitar',
    'segurado.criar',
    'segurado.gerenciar_proprios',
    'comissao.visualizar_propria',
    'financeiro.visualizar',
  ],
  backoffice: [
    'cotacao.visualizar_todas',
    'cotacao.aprovar',
    'cotacao.recusar',
    'apolice.visualizar_todas',
    'apolice.cancelar',
    'sinistro.visualizar_todos',
    'sinistro.aprovar',
    'sinistro.negar',
    'sinistro.pagar',
    'endosso.aprovar',
    'endosso.recusar',
    'segurado.criar',
    'segurado.gerenciar_todos',
    'comissao.visualizar_todas',
    'financeiro.visualizar',
    'financeiro.gerenciar',
    'subscricao.ver_fila',
    'subscricao.gerenciar',
    'relatorio.operacional',
    'corretora.visualizar',
  ],
  admin: [
    'cotacao.criar',
    'cotacao.editar',
    'cotacao.visualizar_proprias',
    'cotacao.visualizar_todas',
    'cotacao.aprovar',
    'cotacao.recusar',
    'apolice.visualizar_proprias',
    'apolice.visualizar_todas',
    'apolice.emitir',
    'apolice.cancelar',
    'sinistro.criar',
    'sinistro.visualizar_proprios',
    'sinistro.visualizar_todos',
    'sinistro.aprovar',
    'sinistro.negar',
    'sinistro.pagar',
    'endosso.solicitar',
    'endosso.aprovar',
    'endosso.recusar',
    'segurado.criar',
    'segurado.gerenciar_proprios',
    'segurado.gerenciar_todos',
    'comissao.visualizar_propria',
    'comissao.visualizar_todas',
    'financeiro.visualizar',
    'financeiro.gerenciar',
    'subscricao.ver_fila',
    'subscricao.gerenciar',
    'relatorio.operacional',
    'relatorio.gerencial',
    'corretora.visualizar',
    'corretora.gerenciar',
    'usuario.gerenciar',
    'produto.gerenciar',
    'regra.configurar',
    'auditoria.ver',
  ],
}

// Manter retrocompatibilidade com código legado
export type UserRole = Role
