import React from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'

interface CardRelatorio {
  emoji: string
  titulo: string
  subtitulo: string
  path: string
  roles: ('corretor' | 'backoffice' | 'admin')[]
  cor: string
}

const CARDS: CardRelatorio[] = [
  // Corretor
  { emoji: '📈', titulo: 'Minha Produção',        subtitulo: 'Prêmio emitido, apólices, ticket médio',          path: '/relatorios/minha-producao',    roles: ['corretor','backoffice','admin'], cor: '#3B82F6' },
  { emoji: '💰', titulo: 'Minhas Comissões',       subtitulo: 'Pagas, liberadas, projeção 90 dias',              path: '/relatorios/minhas-comissoes',   roles: ['corretor','backoffice','admin'], cor: '#10B981' },
  { emoji: '📋', titulo: 'Minha Carteira',         subtitulo: 'Apólices ativas, sinistralidade, top clientes',   path: '/relatorios/minha-carteira',     roles: ['corretor','backoffice','admin'], cor: '#8B5CF6' },
  { emoji: '🔄', titulo: 'Meu Funil de Conversão', subtitulo: 'Cotações → subscrição → emissão, taxa de conv.',  path: '/relatorios/meu-funil',          roles: ['corretor','backoffice','admin'], cor: '#F59E0B' },
  // Backoffice + Admin
  { emoji: '🏢', titulo: 'Produção Global',        subtitulo: 'Visão consolidada de toda a carteira',            path: '/relatorios/producao',           roles: ['backoffice','admin'], cor: '#06B6D4' },
  { emoji: '📊', titulo: 'Sinistralidade',          subtitulo: 'Por produto, evolução mensal, top sinistros',    path: '/relatorios/sinistralidade',     roles: ['backoffice','admin'], cor: '#EF4444' },
  { emoji: '👥', titulo: 'Ranking de Corretores',  subtitulo: 'Produção, sinistralidade, taxa de conversão',     path: '/relatorios/ranking',            roles: ['backoffice','admin'], cor: '#F59E0B' },
  { emoji: '⏱️', titulo: 'SLA Operacional',         subtitulo: 'Subscrição, regulação, itens estourados',        path: '/relatorios/sla',                roles: ['backoffice','admin'], cor: '#EC4899' },
  { emoji: '📦', titulo: 'Ranking de Produtos',    subtitulo: 'Share, sinistralidade, ticket médio',             path: '/relatorios/produtos',           roles: ['backoffice','admin'], cor: '#6366F1' },
  // Admin
  { emoji: '🛡️', titulo: 'Auditoria Consolidada',  subtitulo: 'Ações por tipo, usuário, entidade',               path: '/relatorios/auditoria',          roles: ['admin'], cor: '#7C3AED' },
  { emoji: '💼', titulo: 'P&L da Corretora',       subtitulo: 'Receita, custo, margem, projeção',                path: '/relatorios/pnl',                roles: ['admin'], cor: '#059669' },
]

export default function RelatoriosHub() {
  const navigate = useNavigate()
  const { hasRole } = useAuth()

  const visíveis = CARDS.filter(c =>
    c.roles.some(r =>
      (r === 'corretor'   && hasRole('corretor'))   ||
      (r === 'backoffice' && hasRole('backoffice'))  ||
      (r === 'admin'      && hasRole('admin'))
    )
  )

  return (
    <div style={{ padding: '32px 40px', maxWidth: 1200, margin: '0 auto' }}>
      {/* Header */}
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontSize: 26, fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
          Central de Relatórios
        </h1>
        <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginTop: 6 }}>
          Dados consolidados · Atualização em tempo real · Exportação em XLSX, PDF ou CSV
        </p>
      </div>

      {/* Grid de cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
        gap: 20,
      }}>
        {visíveis.map(card => (
          <button
            key={card.path}
            onClick={() => navigate(card.path)}
            style={{
              background: 'var(--bg-surface)',
              border: '1px solid var(--border-default)',
              borderRadius: 16,
              padding: 24,
              textAlign: 'left',
              cursor: 'pointer',
              transition: 'all 0.2s',
              boxShadow: 'var(--shadow-sm)',
            }}
            onMouseEnter={e => {
              e.currentTarget.style.boxShadow = 'var(--shadow-md)'
              e.currentTarget.style.transform = 'translateY(-2px)'
              e.currentTarget.style.borderColor = card.cor
            }}
            onMouseLeave={e => {
              e.currentTarget.style.boxShadow = 'var(--shadow-sm)'
              e.currentTarget.style.transform = 'translateY(0)'
              e.currentTarget.style.borderColor = 'var(--border-default)'
            }}
          >
            {/* Ícone + cor lateral */}
            <div style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: 16,
              marginBottom: 12,
            }}>
              <div style={{
                width: 48,
                height: 48,
                borderRadius: 12,
                background: card.cor + '18',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 24,
                flexShrink: 0,
              }}>
                {card.emoji}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 15, fontWeight: 600, color: 'var(--text-primary)', lineHeight: 1.3 }}>
                  {card.titulo}
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4, lineHeight: 1.4 }}>
                  {card.subtitulo}
                </div>
              </div>
            </div>

            {/* Rodapé */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingTop: 12,
              borderTop: '1px solid var(--border-default)',
            }}>
              <span style={{ fontSize: 11, color: 'var(--text-secondary)' }}>
                Atualizado há 5 min
              </span>
              <span style={{ fontSize: 12, color: card.cor, fontWeight: 600 }}>
                Abrir →
              </span>
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}
