import type { AppEvent } from '../../types/Event'
import type { EventDefinition, TipoResolucao } from './eventCatalog'
import { MOCK_APOLICES } from '../../mocks'
import { MOCK_SINISTROS } from '../../mocks'
import { MOCK_USERS } from '../../mocks'
import { MOCK_SEGURADOS } from '../../mocks'

// ─── Destinatário Resolvido ───────────────────────────────────────────────────

export interface ResolvedRecipient {
  userId?: string            // null para segurado mockado
  emailDestino: string
  nome: string
  role: string
  canais: Array<'in_app' | 'email'>
}

// ─── Helpers de lookup ────────────────────────────────────────────────────────

function getUserById(id: string) {
  return MOCK_USERS.find(u => u.id === id) ?? null
}

function getUsersByRole(role: string) {
  return MOCK_USERS.filter(u => u.role === role)
}

function getApoliceById(id: string) {
  return MOCK_APOLICES.find(a => a.id === id) ?? null
}

function getSinistroById(id: string) {
  return MOCK_SINISTROS.find(s => s.id === id) ?? null
}

function getSeguradoById(id: string) {
  return MOCK_SEGURADOS.find(s => s.id === id) ?? null
}

// ─── Resolver ─────────────────────────────────────────────────────────────────

export function resolveRecipients(
  event: AppEvent,
  def: EventDefinition,
): ResolvedRecipient[] {
  const recipients: ResolvedRecipient[] = []
  const payload = event.payload as Record<string, string>

  for (const dest of def.destinatarios) {
    const resolved = resolveByType(dest.tipoResolucao, event, payload)
    for (const r of resolved) {
      recipients.push({ ...r, canais: dest.canais })
    }
  }

  // Deduplicar por userId+canais — evita duplicatas se o mesmo user aparecer em múltiplos destinos
  const seen = new Set<string>()
  return recipients.filter(r => {
    const key = `${r.userId ?? r.emailDestino}::${r.canais.join(',')}`
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}

function resolveByType(
  tipo: TipoResolucao,
  event: AppEvent,
  payload: Record<string, string>,
): Omit<ResolvedRecipient, 'canais'>[] {
  switch (tipo) {
    case 'dono_da_cotacao': {
      const corretorId = payload.corretorId
      if (!corretorId) return []
      const user = getUserById(corretorId)
      if (!user) return []
      return [{ userId: user.id, emailDestino: user.email, nome: user.name, role: user.role }]
    }

    case 'corretor_da_apolice': {
      // tenta via payload.corretorId
      let corretorId = payload.corretorId
      // se não vier no payload, tenta via apoliceId no contexto
      if (!corretorId && event.contextoEntidade.tipo === 'apolice') {
        const apolice = getApoliceById(event.contextoEntidade.id)
        corretorId = apolice?.corretorId ?? ''
      }
      if (!corretorId) return []
      const user = getUserById(corretorId)
      if (!user) return []
      return [{ userId: user.id, emailDestino: user.email, nome: user.name, role: user.role }]
    }

    case 'corretor_do_sinistro': {
      let corretorId = payload.corretorId
      if (!corretorId && event.contextoEntidade.tipo === 'sinistro') {
        const sinistro = getSinistroById(event.contextoEntidade.id)
        if (sinistro) {
          // buscar corretor via apolice do sinistro
          const apolice = getApoliceById(sinistro.apoliceId)
          corretorId = apolice?.corretorId ?? ''
        }
      }
      if (!corretorId) return []
      const user = getUserById(corretorId)
      if (!user) return []
      return [{ userId: user.id, emailDestino: user.email, nome: user.name, role: user.role }]
    }

    case 'todos_backoffice': {
      return getUsersByRole('backoffice').map(u => ({
        userId: u.id, emailDestino: u.email, nome: u.name, role: u.role,
      }))
    }

    case 'admin_estatico': {
      return getUsersByRole('admin').map(u => ({
        userId: u.id, emailDestino: u.email, nome: u.name, role: u.role,
      }))
    }

    case 'segurado_da_apolice': {
      // busca via payload.seguradoId ou via apolice
      let seguradoId = payload.seguradoId
      if (!seguradoId && event.contextoEntidade.tipo === 'apolice') {
        const apolice = getApoliceById(event.contextoEntidade.id)
        seguradoId = apolice?.seguradoId ?? ''
      }
      if (!seguradoId) {
        // fallback: email genérico
        return [{
          userId: undefined,
          emailDestino: 'segurado@empresa.com.br',
          nome: (payload.seguradoNome as string) ?? 'Segurado',
          role: 'segurado_mock',
        }]
      }
      const segurado = getSeguradoById(seguradoId)
      if (segurado) {
        const emailContato = segurado.contatos?.find(c => c.tipo === 'email')?.valor
          ?? `contato+${seguradoId}@empresa.com.br`
        const nomeDisplay = (segurado as Record<string, unknown>).nomeFantasia as string
          ?? (segurado as Record<string, unknown>).razaoSocial as string
          ?? segurado.nome
          ?? 'Segurado'
        return [{
          userId: undefined,
          emailDestino: emailContato,
          nome: nomeDisplay,
          role: 'segurado_mock',
        }]
      }
      return [{
        userId: undefined,
        emailDestino: `segurado+${seguradoId}@empresa.com.br`,
        nome: (payload.seguradoNome as string) ?? 'Segurado',
        role: 'segurado_mock',
      }]
    }

    default:
      return []
  }
}
