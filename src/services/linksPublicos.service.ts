import { MOCK_LINKS_PUBLICOS } from '../mocks/linksPublicos.mock'
import type { LinkPublico, AcaoClienteLink } from '../types/AreaCliente'
import type { EntidadeTipo } from '../types/Sla'
import { eventBus } from './events/eventBus'

// ─── runtime store ────────────────────────────────────────────────────────────
let _runtimeLinks: LinkPublico[] = MOCK_LINKS_PUBLICOS.map(l => ({ ...l }))
const _acoesLog: AcaoClienteLink[] = []

// ─── helpers ──────────────────────────────────────────────────────────────────
function getAuthUserId(): string {
  try {
    const raw = localStorage.getItem('stg-auth')
    if (raw) {
      const parsed = JSON.parse(raw)
      return parsed?.state?.user?.id ?? 'usr-004'
    }
  } catch { /* ignore */ }
  return 'usr-004'
}

function gerarToken(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
  return Array.from({ length: 12 }, () => chars[Math.floor(Math.random() * chars.length)]).join('')
}

// ─── gerarLink ────────────────────────────────────────────────────────────────
export async function gerarLink(
  tipo: LinkPublico['tipo'],
  entidadeTipo: EntidadeTipo,
  entidadeId: string,
  validadeDias = 7,
  criadoPorNome = 'Corretor'
): Promise<LinkPublico> {
  await new Promise(r => setTimeout(r, 250))
  const userId = getAuthUserId()
  const agora = new Date()

  const link: LinkPublico = {
    id: `lnk-${Date.now()}`,
    token: gerarToken(),
    tipo,
    entidadeTipo,
    entidadeId,
    criadoPor: userId,
    criadoPorNome,
    criadoEm: agora.toISOString(),
    expiraEm: new Date(agora.getTime() + validadeDias * 86_400_000).toISOString(),
    acessos: 0,
    ativo: true,
  }

  _runtimeLinks.push(link)
  return link
}

// ─── resolver ─────────────────────────────────────────────────────────────────
export function resolver(token: string): LinkPublico | null {
  const link = _runtimeLinks.find(l => l.token === token)
  if (!link) return null
  if (!link.ativo) return null
  if (new Date(link.expiraEm) < new Date()) return null
  return link
}

// ─── registrarAcesso ──────────────────────────────────────────────────────────
export function registrarAcesso(token: string): void {
  const idx = _runtimeLinks.findIndex(l => l.token === token)
  if (idx === -1) return
  _runtimeLinks[idx] = {
    ..._runtimeLinks[idx],
    acessos: _runtimeLinks[idx].acessos + 1,
    acessadoEm: new Date().toISOString(),
  }
}

// ─── registrarAcaoCliente ─────────────────────────────────────────────────────
export function registrarAcaoCliente(
  token: string,
  acao: AcaoClienteLink['acao'],
  observacao?: string
): void {
  const link = resolver(token)
  if (!link) return

  const acaoLog: AcaoClienteLink = {
    token,
    acao,
    observacao,
    registradaEm: new Date().toISOString(),
  }
  _acoesLog.push(acaoLog)

  // Emite evento correspondente
  const tipoEvento =
    acao === 'aceitar' ? 'cliente.aceitou_proposta'
    : acao === 'recusar' ? 'cliente.recusou_proposta'
    : 'cliente.anexou_documento_via_link'

  eventBus.emit(
    tipoEvento,
    {
      token,
      entidadeId: link.entidadeId,
      entidadeTipo: link.entidadeTipo,
      acao,
      observacao,
      criadoPor: link.criadoPor,
    },
    { tipo: link.entidadeTipo as EntidadeTipo, id: link.entidadeId },
    'cliente-anonimo',
  )
}

// ─── desativar ────────────────────────────────────────────────────────────────
export async function desativarLink(id: string): Promise<void> {
  await new Promise(r => setTimeout(r, 200))
  const idx = _runtimeLinks.findIndex(l => l.id === id)
  if (idx === -1) return
  _runtimeLinks[idx] = { ..._runtimeLinks[idx], ativo: false }
}

// ─── listByUser ───────────────────────────────────────────────────────────────
export function listLinksByUser(userId: string): LinkPublico[] {
  return _runtimeLinks.filter(l => l.criadoPor === userId)
}

// ─── getAcoesLog ──────────────────────────────────────────────────────────────
export function getAcoesLog(): AcaoClienteLink[] {
  return [..._acoesLog]
}
