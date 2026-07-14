import React from 'react'
import { useOutletContext } from 'react-router-dom'
import type { Segurado } from '../../../types/Segurado'

interface Ctx { segurado: Segurado }

const TIPO_CONTATO: Record<string, string> = {
  email:    '✉️ E-mail',
  celular:  '📱 Celular',
  telefone: '📞 Telefone',
  whatsapp: '💬 WhatsApp',
}

function Row({ label, value }: { label: string; value?: string | null }) {
  return (
    <div style={{
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      padding: '8px 0',
      borderBottom: '1px solid var(--border)',
      gap: 12,
    }}>
      <span style={{ fontSize: 12.5, color: 'var(--text-secondary)', flexShrink: 0, minWidth: 140 }}>{label}</span>
      <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', textAlign: 'right' }}>
        {value || '—'}
      </span>
    </div>
  )
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{
      background: 'var(--surface)',
      border: '1px solid var(--border)',
      borderRadius: 12,
      padding: 24,
    }}>
      <div style={{ fontWeight: 700, fontSize: 13, color: 'var(--stg-navy-900)', marginBottom: 16, letterSpacing: '0.02em' }}>
        {title}
      </div>
      {children}
    </div>
  )
}

export default function TabDados() {
  const { segurado } = useOutletContext<Ctx>()

  const criadoEm = new Date(segurado.criadoEm).toLocaleDateString('pt-BR', {
    day: '2-digit', month: 'long', year: 'numeric',
  })

  return (
    <div className="tab-content" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
      {/* ── Identificação ────────────────────────────────────────── */}
      <Card title="Identificação">
        <Row label="Tipo" value={segurado.tipo === 'PJ' ? 'Pessoa Jurídica' : 'Pessoa Física'} />
        <Row label={segurado.tipo === 'PJ' ? 'CNPJ' : 'CPF'} value={segurado.documento} />
        <Row label="Razão Social / Nome" value={segurado.nome} />
        {segurado.nomeFantasia && (
          <Row label="Nome Fantasia" value={segurado.nomeFantasia} />
        )}
        <Row label="Cliente desde" value={criadoEm} />
        <Row label="Status" value={segurado.ativo ? 'Ativo' : 'Inativo'} />
      </Card>

      {/* ── Endereço ─────────────────────────────────────────────── */}
      <Card title="Endereço">
        <Row
          label="Logradouro"
          value={`${segurado.endereco.logradouro}, ${segurado.endereco.numero}${segurado.endereco.complemento ? ` — ${segurado.endereco.complemento}` : ''}`}
        />
        <Row label="Bairro" value={segurado.endereco.bairro} />
        <Row label="Cidade" value={`${segurado.endereco.cidade} / ${segurado.endereco.uf}`} />
        <Row label="CEP" value={segurado.endereco.cep} />
      </Card>

      {/* ── Contatos ─────────────────────────────────────────────── */}
      <Card title="Contatos">
        {segurado.contatos.length === 0 ? (
          <div style={{ fontSize: 13, color: 'var(--text-tertiary)', textAlign: 'center', padding: '16px 0' }}>
            Nenhum contato cadastrado
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {segurado.contatos.map((c, i) => (
              <div key={i} style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '8px 10px',
                background: 'var(--bg)',
                borderRadius: 8,
                border: c.principal ? '1px solid var(--stg-sage-300)' : '1px solid var(--border)',
              }}>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--text-tertiary)', marginBottom: 2 }}>
                    {TIPO_CONTATO[c.tipo] ?? c.tipo}
                    {c.principal && (
                      <span style={{ marginLeft: 6, color: 'var(--stg-sage-700)', fontWeight: 700 }}>Principal</span>
                    )}
                  </div>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>{c.valor}</div>
                </div>
                {c.tipo === 'email' && (
                  <a
                    href={`mailto:${c.valor}`}
                    style={{ fontSize: 11.5, color: 'var(--stg-navy-600)', textDecoration: 'none', fontWeight: 600 }}
                    onClick={e => e.stopPropagation()}
                  >
                    Enviar →
                  </a>
                )}
                {(c.tipo === 'celular' || c.tipo === 'telefone') && (
                  <a
                    href={`tel:${c.valor.replace(/\D/g, '')}`}
                    style={{ fontSize: 11.5, color: 'var(--stg-sage-700)', textDecoration: 'none', fontWeight: 600 }}
                    onClick={e => e.stopPropagation()}
                  >
                    Ligar →
                  </a>
                )}
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* ── Relacionamento ───────────────────────────────────────── */}
      <Card title="Relacionamento">
        <Row label="Código interno" value={segurado.id} />
        <Row label="Corretora ID" value={segurado.corretoraId} />
        <div style={{ marginTop: 16, padding: 12, background: 'var(--stg-amber-50, #fffbeb)', borderRadius: 8, border: '1px solid var(--stg-amber-200, #fde68a)' }}>
          <div style={{ fontSize: 11.5, color: 'var(--stg-amber-700, #b45309)', fontWeight: 700, marginBottom: 4 }}>
            ℹ️ Edição de dados
          </div>
          <div style={{ fontSize: 11.5, color: 'var(--stg-amber-800, #92400e)', lineHeight: 1.5 }}>
            Para editar dados cadastrais, acesse o módulo de Gestão de Clientes ou solicite ao administrador do sistema.
          </div>
        </div>
      </Card>
    </div>
  )
}
