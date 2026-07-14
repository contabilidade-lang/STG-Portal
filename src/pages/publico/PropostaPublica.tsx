import React from 'react'
import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  resolver,
  registrarAcesso,
  registrarAcaoCliente,
} from '../../services/linksPublicos.service'
import type { LinkPublico } from '../../types/AreaCliente'
import { MOCK_COTACOES } from '../../mocks/cotacoes.mock'

// ─── Layout minimalista público ────────────────────────────────────────────────
function PublicoLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header simples */}
      <header className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-2xl mx-auto flex items-center gap-3">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-sm font-bold"
            style={{ background: 'var(--stg-navy)' }}
          >
            S
          </div>
          <span className="font-semibold text-gray-800">STG Portal</span>
          <span className="text-gray-400 text-sm ml-auto">Portal do Cliente</span>
        </div>
      </header>

      {/* Conteúdo */}
      <main className="flex-1 py-10 px-4">
        <div className="max-w-2xl mx-auto">
          {children}
        </div>
      </main>

      {/* Rodapé */}
      <footer className="py-6 text-center text-xs text-gray-400 border-t border-gray-200">
        STG Portal — Plataforma segura de seguros corporativos
      </footer>
    </div>
  )
}

// ─── Página principal ──────────────────────────────────────────────────────────
export default function PropostaPublica() {
  const { token } = useParams<{ token: string }>()
  const navigate = useNavigate()

  const [link, setLink] = useState<LinkPublico | null | undefined>(undefined) // undefined = carregando
  const [acao, setAcao] = useState<'aceitar' | 'recusar' | 'anexar_documento' | null>(null)
  const [motivo, setMotivo] = useState('')
  const [concluido, setConcluido] = useState(false)
  const [erro, setErro] = useState('')

  useEffect(() => {
    if (!token) { setLink(null); return }
    const l = resolver(token)
    setLink(l)
    if (l) registrarAcesso(token)
  }, [token])

  // Carregando
  if (link === undefined) {
    return (
      <PublicoLayout>
        <div className="text-center py-20 text-gray-500">Carregando...</div>
      </PublicoLayout>
    )
  }

  // Link inválido/expirado
  if (!link) {
    return (
      <PublicoLayout>
        <div className="text-center py-20">
          <div className="text-5xl mb-4">🔗</div>
          <h1 className="text-xl font-bold text-gray-800 mb-2">Link inválido ou expirado</h1>
          <p className="text-gray-500">Este link não existe, foi desativado ou expirou.</p>
          <p className="text-gray-400 text-sm mt-4">
            Entre em contato com seu corretor para obter um novo link.
          </p>
        </div>
      </PublicoLayout>
    )
  }

  // Dados da cotação
  const cotacao = MOCK_COTACOES.find(c => c.id === link.entidadeId)
  const diasRestantes = Math.ceil(
    (new Date(link.expiraEm).getTime() - Date.now()) / 86_400_000
  )

  function confirmarAcao(acaoSelecionada: 'aceitar' | 'recusar' | 'anexar_documento') {
    if (!token) return
    registrarAcaoCliente(token, acaoSelecionada, motivo || undefined)
    setConcluido(true)
    setAcao(acaoSelecionada)
  }

  // Conclusão
  if (concluido) {
    const msgs = {
      aceitar: { icon: '✅', titulo: 'Proposta aceita!', texto: 'Seu corretor foi notificado e entrará em contato em breve.' },
      recusar: { icon: '❌', titulo: 'Proposta recusada', texto: 'Obrigado pelo retorno. Seu corretor foi informado.' },
      anexar_documento: { icon: '📎', titulo: 'Documento registrado', texto: 'O documento foi registrado com sucesso. Seu corretor será notificado.' },
    }
    const msg = msgs[acao!]
    return (
      <PublicoLayout>
        <div className="text-center py-20">
          <div className="text-5xl mb-4">{msg.icon}</div>
          <h1 className="text-xl font-bold text-gray-800 mb-2">{msg.titulo}</h1>
          <p className="text-gray-500">{msg.texto}</p>
        </div>
      </PublicoLayout>
    )
  }

  return (
    <PublicoLayout>
      <div className="space-y-6">
        {/* Badge de expiração */}
        <div className={`text-sm px-4 py-2 rounded-lg flex items-center gap-2 ${
          diasRestantes <= 2 ? 'bg-red-50 text-red-700 border border-red-200'
          : 'bg-blue-50 text-blue-700 border border-blue-200'
        }`}>
          <span>⏱️</span>
          <span>Este link expira em <strong>{diasRestantes} dia{diasRestantes !== 1 ? 's' : ''}</strong></span>
        </div>

        {/* Card da proposta */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
          {/* Header do card */}
          <div className="p-6 border-b border-gray-100" style={{ background: 'var(--stg-navy)' }}>
            <p className="text-blue-200 text-xs font-medium uppercase tracking-wide mb-1">Proposta de Seguro</p>
            <h1 className="text-white text-xl font-bold">
              {cotacao?.produtoNome ?? 'Proposta'}
            </h1>
            {cotacao?.numeroProposta && (
              <p className="text-blue-200 text-sm mt-1">{cotacao.numeroProposta}</p>
            )}
          </div>

          {/* Detalhes */}
          <div className="p-6 space-y-4">
            {cotacao ? (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Segurado</p>
                    <p className="text-sm font-semibold text-gray-800">{cotacao.seguradoNome}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Produto</p>
                    <p className="text-sm font-semibold text-gray-800">{cotacao.produtoNome}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Prêmio estimado</p>
                    <p className="text-lg font-bold text-[var(--stg-navy)]">
                      {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(cotacao.premioEstimado ?? 0)}
                    </p>
                  </div>
                  {cotacao.dadosWizard?.vigenciaInicio && (
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Vigência sugerida</p>
                      <p className="text-sm font-semibold text-gray-800">
                        {new Date(cotacao.dadosWizard.vigenciaInicio as string).toLocaleDateString('pt-BR')}
                        {' — '}
                        {new Date(cotacao.dadosWizard.vigenciaFim as string).toLocaleDateString('pt-BR')}
                      </p>
                    </div>
                  )}
                </div>

                {cotacao.dadosWizard?.coberturasSelecionadas && (
                  <div>
                    <p className="text-xs text-gray-500 mb-2">Coberturas incluídas</p>
                    <div className="flex flex-wrap gap-2">
                      {(cotacao.dadosWizard.coberturasSelecionadas as string[]).map(c => (
                        <span key={c} className="text-xs px-3 py-1 bg-green-50 text-green-700 rounded-full border border-green-200">
                          ✓ {c}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </>
            ) : (
              <p className="text-gray-500 text-sm">Detalhes da proposta não disponíveis.</p>
            )}
          </div>
        </div>

        {/* Ações do cliente */}
        <div className="space-y-3">
          {!acao && (
            <>
              <button
                onClick={() => confirmarAcao('aceitar')}
                className="w-full py-4 px-6 rounded-xl bg-green-600 hover:bg-green-700 text-white font-semibold text-lg transition-colors flex items-center justify-center gap-3"
              >
                <span>✅</span> Aceitar proposta
              </button>

              <button
                onClick={() => setAcao('anexar_documento')}
                className="w-full py-3 px-6 rounded-xl border-2 border-gray-300 hover:border-gray-400 text-gray-700 font-medium transition-colors flex items-center justify-center gap-3"
              >
                <span>📎</span> Anexar documento
              </button>

              <button
                onClick={() => setAcao('recusar')}
                className="w-full py-3 px-6 rounded-xl border-2 border-red-200 hover:border-red-300 text-red-600 font-medium transition-colors flex items-center justify-center gap-3"
              >
                <span>❌</span> Recusar proposta
              </button>
            </>
          )}

          {/* Modal inline Recusar */}
          {acao === 'recusar' && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-5 space-y-3">
              <h3 className="font-semibold text-red-800">Motivo da recusa (opcional)</h3>
              <textarea
                value={motivo}
                onChange={e => setMotivo(e.target.value)}
                placeholder="Ex: preço acima do orçamento, mudança de seguradora..."
                className="w-full border border-red-300 rounded-lg px-3 py-2 text-sm resize-none h-24"
              />
              <div className="flex gap-3">
                <button
                  onClick={() => confirmarAcao('recusar')}
                  className="flex-1 py-2 rounded-lg bg-red-600 text-white font-medium hover:bg-red-700"
                >
                  Confirmar recusa
                </button>
                <button
                  onClick={() => setAcao(null)}
                  className="flex-1 py-2 rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-50"
                >
                  Cancelar
                </button>
              </div>
            </div>
          )}

          {/* Upload documento (simulado) */}
          {acao === 'anexar_documento' && (
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-5 space-y-3">
              <h3 className="font-semibold text-blue-800">📎 Anexar documento</h3>
              <p className="text-sm text-blue-700">Selecione o arquivo a enviar (simulado — não realiza upload real)</p>
              <input
                type="file"
                className="w-full text-sm"
                onChange={() => {
                  setTimeout(() => confirmarAcao('anexar_documento'), 500)
                }}
              />
              <button
                onClick={() => setAcao(null)}
                className="text-sm text-blue-600 hover:underline"
              >
                Cancelar
              </button>
            </div>
          )}
        </div>

        {/* Rodapé da proposta */}
        <div className="text-center text-xs text-gray-400 space-y-1">
          <p>Dúvidas? Fale com <strong>{link.criadoPorNome}</strong></p>
          <p>
            <a
              href={`https://wa.me/?text=Olá ${link.criadoPorNome}, tenho dúvidas sobre a proposta enviada.`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-green-600 hover:underline"
            >
              💬 Falar via WhatsApp
            </a>
          </p>
        </div>
      </div>
    </PublicoLayout>
  )
}
