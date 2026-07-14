import type { User } from '../types/User'
import { ROLE_PERMISSIONS } from '../types/User'

/** Usuários mockados — um por role + 2 corretores extras para realismo */
export const MOCK_USERS: readonly User[] = [
  // ── Corretor A (Intact) ─────────────────────────────────────────────────────
  {
    id: 'usr-001',
    name: 'Gean Moreira',
    email: 'gean@intactseguros.com.br',
    role: 'corretor',
    permissions: ROLE_PERMISSIONS.corretor,
    initials: 'GM',
    corretora: {
      id: 'cor-001',
      nome: 'Intact Corretores de Seguros Ltda',
      cnpj: '12.345.678/0001-90',
      susep: '10.0218.06',
    },
  },
  // ── Corretor B (Intact) ─────────────────────────────────────────────────────
  {
    id: 'usr-002',
    name: 'Priscila Amaral',
    email: 'priscila@intactseguros.com.br',
    role: 'corretor',
    permissions: ROLE_PERMISSIONS.corretor,
    initials: 'PA',
    corretora: {
      id: 'cor-001',
      nome: 'Intact Corretores de Seguros Ltda',
      cnpj: '12.345.678/0001-90',
      susep: '10.0218.06',
    },
  },
  // ── Corretor C (Log Brasil) ──────────────────────────────────────────────────
  {
    id: 'usr-003',
    name: 'Ricardo Fontes',
    email: 'ricardo@logbrasil.com.br',
    role: 'corretor',
    permissions: ROLE_PERMISSIONS.corretor,
    initials: 'RF',
    corretora: {
      id: 'cor-002',
      nome: 'Log Brasil Corretora de Seguros S.A.',
      cnpj: '98.765.432/0001-11',
      susep: '10.1524.09',
    },
  },
  // ── Backoffice STG ───────────────────────────────────────────────────────────
  {
    id: 'usr-004',
    name: 'Ana Lima',
    email: 'ana.lima@stgseguros.com.br',
    role: 'backoffice',
    permissions: ROLE_PERMISSIONS.backoffice,
    initials: 'AL',
    corretora: {
      id: 'stg',
      nome: 'STG Seguros',
      cnpj: '00.000.000/0001-00',
      susep: '00.0000.00',
    },
  },
  // ── Admin STG ────────────────────────────────────────────────────────────────
  {
    id: 'usr-005',
    name: 'Carlos Mendes',
    email: 'carlos@stgseguros.com.br',
    role: 'admin',
    permissions: ROLE_PERMISSIONS.admin,
    initials: 'CM',
    corretora: {
      id: 'stg',
      nome: 'STG Seguros',
      cnpj: '00.000.000/0001-00',
      susep: '00.0000.00',
    },
  },
]

/** Retorna o usuário demo para o role selecionado no Login */
export function getMockUserByRole(role: 'corretor' | 'backoffice' | 'admin'): User {
  const found = MOCK_USERS.find(u => u.role === role)
  if (!found) throw new Error(`No mock user for role: ${role}`)
  return found
}
