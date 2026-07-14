import React from 'react'
import { useOutletContext } from 'react-router-dom'
import type { Segurado } from '../../../types/Segurado'
import { useApolicesBySegurado, useSinistrosBySegurado } from '../../../hooks/queries'
import { fmtBRL, fmtDate } from '../../../utils/format'

interface Ctx { segurado: Segurado }

/** LTV calculado a partir do prêmio total das apólices */
function calcLTV(premios: number[]): number {
  return premios.reduce((s, v) => s + v, 0)
}

/** Próximas ações simuladas — baseadas nos dados do segurado */
function getAcoesSugeridas(segurado: Segurado): { label: string; tipo: 'renovacao' | 'vistoria' | 'contato' | 'cobranca'; prazo: string }[] {
  return [
    { label: 'Verificar renovação de apólices próximas do vencimento', tipo: 'renovacao', prazo: '30 dias'  },
    { label: 'Ligar para confirmar dados cadastrais atualizados',        tipo: 'contato',   prazo: '7 dias'   },
    { label: 'Enviar relatório de sinistralidade do período',            tipo: 'vistoria',  prazo: '15 dias'  },
  ]
}

const TIPO_ACAO_COLOR: Record<string, string> = {
  renovacao: 'var(--stg-sage-700)',
  vistoria:  'var(--stg-amber-700)',
  contato:   'var(--stg-navy-600)',
  cobranca:  'var(--coral-700, #be123c)',
}

const TIPO_ACAO_ICON: Record<string, string> = {
  renovacao: '🔄',
  vistoria:  '🔍',
  contato:   '📞',
  cobranca:  '💰',
}

export default function TabRelacionamento() {
  const { segurado } = useOutletContext<Ctx>()
  const { data: apolices = [], isLoading: loadingAp } = useApolicesBySegurado(segurado.id)
  const { data: sinistros = [], isLoading: loadingSin } = useSinistrosBySegurado(segurado.id)

  const ltv         = calcLTV(apolices.map(a => a.premioTotal))
  const sinAbertos  = sinistros.filter(s => s.status === 'aviso' || s.status === 'regulacao').length
  const acoes       = getAcoesSugeridas(segurado)

  const criadoEm = new Date(segurado.criadoEm)
  const agora    = new Date()
  const mesesCliente = Math.round((agora.getTime() - criadoEm.getTime()) / (1000 * 60 * 60 * 24 * 30))

  const loading = loadingAp || loadingSin

  return (
    <div className="tab-content" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
      {/* ── Métricas de relacionamento ──────────────────────────── */}
      <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 12, padding: 24 }}>
        <div style={{ fontWeight: 700, fontSize: 13, color: 'var(--stg-navy-900)', marginBottom: 20 }}>
          Métricas de Relacionamento
        </div>

        {loading ? (
          <div>{[1,2,3].map(i => <div key={i} className="skeleton" style={{ height: 36, marginBottom: 8, borderRadius: 6 }} />)}</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
            {[
              { label: 'Tempo como cliente',    value: `${mesesCliente} meses`, icon: '📅' },
              { label: 'Cliente desde',          value: fmtDate(segurado.criadoEm), icon: '🗓️' },
              { label: 'Apólices totais',        value: `${apolices.length} apólice${apolices.length !== 1 ? 's' : ''}`, icon: '📋' },
              { label: 'Apólices ativas',        value: `${apolices.filter(a => a.status === 'ativa').length}`, icon: '✅' },
              { label: 'Sinistros registrados', value: `${sinistros.length}`, icon: '⚠️' },
              { label: 'Sinistros abertos',      value: `${sinAbertos}`, icon: '🔴', highlight: sinAbertos > 0 },
              { label: 'LTV estimado',           value: fmtBRL(ltv), icon: '💎', highlight: true, highlightColor: 'var(--stg-sage-700)' },
            ].map(({ label, value, icon, highlight, highlightColor }) => (
              <div key={label} style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '9px 0',
                borderBottom: '1px solid var(--border)',
              }}>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <span style={{ fontSize: 14 }}>{icon}</span>
                  <span style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>{label}</span>
                </div>
                <span style={{
                  fontSize: 13,
                  fontWeight: highlight ? 700 : 600,
                  color: highlightColor ?? (highlight ? 'var(--coral-600)' : 'var(--text-primary)'),
                }}>
                  {value}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── Ações sugeridas ─────────────────────────────────────── */}
      <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 12, padding: 24 }}>
        <div style={{ fontWeight: 700, fontSize: 13, color: 'var(--stg-navy-900)', marginBottom: 20 }}>
          Próximas Ações Sugeridas
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {acoes.map((acao, i) => (
            <div key={i} style={{
              padding: '12px 14px',
              background: 'var(--bg)',
              borderRadius: 9,
              border: '1px solid var(--border)',
              display: 'flex',
              gap: 12,
              alignItems: 'flex-start',
            }}>
              <div style={{ fontSize: 18, flexShrink: 0, marginTop: 1 }}>{TIPO_ACAO_ICON[acao.tipo]}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 4 }}>
                  {acao.label}
                </div>
                <div style={{ fontSize: 11, color: TIPO_ACAO_COLOR[acao.tipo], fontWeight: 700 }}>
                  Prazo: {acao.prazo}
                </div>
              </div>
              <button className="btn btn--ghost btn--sm" style={{ fontSize: 11, flexShrink: 0 }}>
                Concluir
              </button>
            </div>
          ))}
        </div>

        {/* Anotações do corretor */}
        <div style={{ marginTop: 20 }}>
          <div style={{ fontWeight: 700, fontSize: 12, color: 'var(--text-secondary)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Anotações
          </div>
          <textarea
            placeholder="Registre observações sobre este segurado: preferências, pendências, contexto do relacionamento…"
            style={{
              width: '100%',
              minHeight: 100,
              padding: 12,
              fontSize: 12.5,
              lineHeight: 1.6,
              border: '1px solid var(--border)',
              borderRadius: 8,
              background: 'var(--bg)',
              color: 'var(--text-primary)',
              resize: 'vertical',
              outline: 'none',
              fontFamily: 'inherit',
            }}
          />
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 8 }}>
            <button className="btn btn--primary btn--sm" style={{ fontSize: 12 }}>
              Salvar anotação
            </button>
          </div>
        </div>
      </div>

      {/* ── Contatos rápidos ─────────────────────────────────────── */}
      <div style={{
        gridColumn: '1 / -1',
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: 12,
        padding: 24,
      }}>
        <div style={{ fontWeight: 700, fontSize: 13, color: 'var(--stg-navy-900)', marginBottom: 16 }}>
          Contatos Rápidos
        </div>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          {segurado.contatos.map((c, i) => {
            const isEmail = c.tipo === 'email'
            const isTel   = c.tipo === 'celular' || c.tipo === 'telefone'
            return (
              <a
                key={i}
                href={isEmail ? `mailto:${c.valor}` : isTel ? `tel:${c.valor.replace(/\D/g, '')}` : '#'}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '10px 16px',
                  background: 'var(--bg)',
                  border: '1px solid var(--border)',
                  borderRadius: 8,
                  textDecoration: 'none',
                  color: 'var(--text-primary)',
                  fontSize: 13,
                  fontWeight: 600,
                  transition: 'border-color 0.15s',
                }}
              >
                <span style={{ fontSize: 16 }}>
                  {isEmail ? '✉️' : isTel ? '📱' : '🔗'}
                </span>
                <div>
                  <div style={{ fontSize: 10, color: 'var(--text-tertiary)', textTransform: 'capitalize' }}>
                    {c.tipo}{c.principal ? ' · Principal' : ''}
                  </div>
                  <div style={{ fontSize: 12.5 }}>{c.valor}</div>
                </div>
              </a>
            )
          })}
          {segurado.contatos.length === 0 && (
            <div style={{ fontSize: 13, color: 'var(--text-tertiary)' }}>Nenhum contato cadastrado.</div>
          )}
        </div>
      </div>
    </div>
  )
}
