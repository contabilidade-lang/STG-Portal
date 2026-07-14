import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Sidebar } from '../../components/layout/Sidebar'
import { Topbar } from '../../components/layout/Topbar'
import { Icon } from '../../components/ui/Icon'
import { seguradosService, type CreateSeguradoDto } from '../../services/segurados.service'
import type { TipoPessoa, ContatoSegurado, EnderecoSegurado } from '../../types/Segurado'
import { useToast } from '../../components/ToastProvider'
import { useAuth } from '../../contexts/AuthContext'

// ─── Tipos internos do wizard ─────────────────────────────────────────────────

interface Step1Data {
  tipo: TipoPessoa
  documento: string
  nome: string
  nomeFantasia: string
}

interface ContatoForm {
  tipo: 'email' | 'telefone' | 'celular'
  valor: string
  principal: boolean
}

interface Step2Data {
  contatos: ContatoForm[]
}

interface Step3Data {
  cep: string
  logradouro: string
  numero: string
  complemento: string
  bairro: string
  cidade: string
  uf: string
}

const UF_OPTIONS = [
  'AC','AL','AP','AM','BA','CE','DF','ES','GO','MA',
  'MT','MS','MG','PA','PB','PR','PE','PI','RJ','RN',
  'RS','RO','RR','SC','SP','SE','TO',
]

// ─── Helpers ─────────────────────────────────────────────────────────────────

function fmtCPF(v: string): string {
  const d = v.replace(/\D/g, '').slice(0, 11)
  return d
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d{1,2})$/, '$1-$2')
}

function fmtCNPJ(v: string): string {
  const d = v.replace(/\D/g, '').slice(0, 14)
  return d
    .replace(/(\d{2})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1/$2')
    .replace(/(\d{4})(\d{1,2})$/, '$1-$2')
}

function fmtCEP(v: string): string {
  const d = v.replace(/\D/g, '').slice(0, 8)
  return d.replace(/(\d{5})(\d)/, '$1-$2')
}

// ─── Step indicators ──────────────────────────────────────────────────────────

const STEPS = [
  { n: 1, label: 'Identificação' },
  { n: 2, label: 'Contatos' },
  { n: 3, label: 'Endereço' },
]

// ─── Componente principal ─────────────────────────────────────────────────────

export default function SeguradoNovo() {
  const navigate = useNavigate()
  const toast = useToast()
  const { user } = useAuth()

  const [step, setStep] = useState(1)
  const [submitting, setSubmitting] = useState(false)

  // Step 1
  const [s1, setS1] = useState<Step1Data>({
    tipo: 'PJ',
    documento: '',
    nome: '',
    nomeFantasia: '',
  })

  // Step 2
  const [contatos, setContatos] = useState<ContatoForm[]>([
    { tipo: 'email', valor: '', principal: true },
  ])

  // Step 3
  const [s3, setS3] = useState<Step3Data>({
    cep: '',
    logradouro: '',
    numero: '',
    complemento: '',
    bairro: '',
    cidade: '',
    uf: 'SP',
  })

  // ─── Validações ─────────────────────────────────────────────────────────────

  function validateStep1(): string | null {
    if (!s1.documento.trim()) return 'Documento é obrigatório.'
    if (!s1.nome.trim())     return 'Nome / Razão social é obrigatório.'
    if (s1.tipo === 'PF') {
      const d = s1.documento.replace(/\D/g, '')
      if (d.length !== 11) return 'CPF deve ter 11 dígitos.'
    } else {
      const d = s1.documento.replace(/\D/g, '')
      if (d.length !== 14) return 'CNPJ deve ter 14 dígitos.'
    }
    return null
  }

  function validateStep2(): string | null {
    if (contatos.length === 0) return 'Adicione ao menos 1 contato.'
    for (const c of contatos) {
      if (!c.valor.trim()) return 'Todos os contatos precisam ter um valor.'
    }
    const hasPrincipal = contatos.some(c => c.principal)
    if (!hasPrincipal) return 'Marque ao menos 1 contato como principal.'
    return null
  }

  function validateStep3(): string | null {
    if (!s3.cep.trim())       return 'CEP é obrigatório.'
    if (!s3.logradouro.trim()) return 'Logradouro é obrigatório.'
    if (!s3.numero.trim())    return 'Número é obrigatório.'
    if (!s3.bairro.trim())    return 'Bairro é obrigatório.'
    if (!s3.cidade.trim())    return 'Cidade é obrigatória.'
    if (!s3.uf.trim())        return 'UF é obrigatória.'
    return null
  }

  const [error, setError] = useState<string | null>(null)

  // ─── Navegação entre steps ───────────────────────────────────────────────────

  function goNext() {
    setError(null)
    let err: string | null = null
    if (step === 1) err = validateStep1()
    if (step === 2) err = validateStep2()
    if (err) { setError(err); return }
    setStep(s => s + 1)
  }

  function goBack() {
    setError(null)
    setStep(s => s - 1)
  }

  // ─── Submissão ───────────────────────────────────────────────────────────────

  async function handleSubmit() {
    setError(null)
    const err = validateStep3()
    if (err) { setError(err); return }

    setSubmitting(true)
    try {
      const dto: CreateSeguradoDto = {
        tipo: s1.tipo,
        documento: s1.documento.replace(/\D/g, ''),
        nome: s1.nome.trim(),
        nomeFantasia: s1.nomeFantasia.trim() || undefined,
        corretoraId: user?.corretoraId ?? 'cor-001',
        contatos: contatos
          .filter(c => c.valor.trim())
          .map<ContatoSegurado>(c => ({
            tipo: c.tipo,
            valor: c.valor.trim(),
            principal: c.principal,
          })),
        endereco: {
          cep: s3.cep.replace(/\D/g, ''),
          logradouro: s3.logradouro.trim(),
          numero: s3.numero.trim(),
          complemento: s3.complemento.trim() || undefined,
          bairro: s3.bairro.trim(),
          cidade: s3.cidade.trim(),
          uf: s3.uf,
        } as EnderecoSegurado,
      }

      const newSeg = await seguradosService.create(dto)
      toast.success('Segurado cadastrado com sucesso!')
      navigate(`/segurados/${newSeg.id}/dados`)
    } catch (e) {
      setError('Erro ao cadastrar segurado. Tente novamente.')
      setSubmitting(false)
    }
  }

  // ─── Contatos helpers ────────────────────────────────────────────────────────

  function addContato() {
    setContatos(prev => [...prev, { tipo: 'email', valor: '', principal: false }])
  }

  function removeContato(i: number) {
    setContatos(prev => {
      const next = prev.filter((_, idx) => idx !== i)
      // garante pelo menos 1 principal
      if (next.length > 0 && !next.some(c => c.principal)) {
        next[0] = { ...next[0], principal: true }
      }
      return next
    })
  }

  function updateContato(i: number, patch: Partial<ContatoForm>) {
    setContatos(prev => prev.map((c, idx) => idx === i ? { ...c, ...patch } : c))
  }

  function setPrincipal(i: number) {
    setContatos(prev => prev.map((c, idx) => ({ ...c, principal: idx === i })))
  }

  // ─── Render ──────────────────────────────────────────────────────────────────

  return (
    <div className="app">
      <Sidebar />
      <div className="content">
        <Topbar
          crumbs={['Segurados', 'Novo Segurado']}
          actions={
            <button className="btn btn--ghost btn--sm" onClick={() => navigate('/segurados')}>
              <Icon name="x" size={13} /> Cancelar
            </button>
          }
        />

        <div className="page" style={{ maxWidth: 740, margin: '0 auto' }}>
          {/* Header */}
          <div>
            <div className="eyebrow">CRM · Segurados</div>
            <h1 className="h-page" style={{ marginTop: '6px' }}>Novo Segurado</h1>
            <p style={{ fontSize: '13.5px', color: 'var(--text-secondary)', margin: '4px 0 0' }}>
              Preencha os dados em 3 etapas para cadastrar um novo segurado.
            </p>
          </div>

          {/* Step indicator */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0' }}>
            {STEPS.map((s, i) => {
              const done    = step > s.n
              const current = step === s.n
              return (
                <React.Fragment key={s.n}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{
                      width: 32, height: 32, borderRadius: '50%', flexShrink: 0,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: '13px', fontWeight: 700,
                      background: done ? 'var(--emerald-600)' : current ? 'var(--stg-navy-900)' : 'var(--gray-200)',
                      color: done || current ? '#fff' : 'var(--text-muted)',
                      transition: 'all 0.2s',
                    }}>
                      {done ? <Icon name="check" size={14} /> : s.n}
                    </div>
                    <div>
                      <div style={{
                        fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.08em',
                        color: 'var(--text-muted)', fontWeight: 600,
                      }}>Passo {s.n}</div>
                      <div style={{
                        fontSize: '13px', fontWeight: current ? 700 : 400,
                        color: current ? 'var(--text-primary)' : done ? 'var(--emerald-600)' : 'var(--text-muted)',
                      }}>
                        {s.label}
                      </div>
                    </div>
                  </div>
                  {i < STEPS.length - 1 && (
                    <div style={{
                      flex: 1, height: 2, margin: '0 16px', borderRadius: 1,
                      background: step > s.n ? 'var(--emerald-400)' : 'var(--gray-200)',
                      transition: 'background 0.3s',
                    }} />
                  )}
                </React.Fragment>
              )
            })}
          </div>

          {/* Card do passo atual */}
          <div className="card" style={{ padding: '32px 36px' }}>

            {/* ─── PASSO 1 — Identificação ────────────────────────────────── */}
            {step === 1 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div>
                  <h2 style={{ fontSize: '18px', fontWeight: 700, margin: '0 0 4px', color: 'var(--text-primary)' }}>
                    Identificação
                  </h2>
                  <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: 0 }}>
                    Informe o tipo de pessoa e os dados básicos do segurado.
                  </p>
                </div>

                {/* Tipo PF / PJ */}
                <div>
                  <label className="field__label">Tipo de Pessoa</label>
                  <div style={{ display: 'flex', gap: '12px', marginTop: '6px' }}>
                    {(['PJ', 'PF'] as TipoPessoa[]).map(t => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setS1(p => ({ ...p, tipo: t, documento: '' }))}
                        style={{
                          flex: 1, padding: '14px', borderRadius: '10px', cursor: 'pointer',
                          border: s1.tipo === t
                            ? '2px solid var(--stg-navy-800)'
                            : '2px solid var(--border)',
                          background: s1.tipo === t ? 'var(--stg-navy-50)' : '#fff',
                          fontFamily: 'inherit',
                          display: 'flex', alignItems: 'center', gap: '10px',
                          transition: 'all 0.15s',
                        }}
                      >
                        <div style={{
                          width: 36, height: 36, borderRadius: '8px',
                          background: s1.tipo === t ? 'var(--stg-navy-800)' : 'var(--gray-100)',
                          color: s1.tipo === t ? '#fff' : 'var(--text-muted)',
                          display: 'grid', placeItems: 'center', flexShrink: 0,
                        }}>
                          <Icon name={t === 'PJ' ? 'building' : 'users'} size={16} />
                        </div>
                        <div style={{ textAlign: 'left' }}>
                          <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)' }}>
                            {t === 'PJ' ? 'Pessoa Jurídica' : 'Pessoa Física'}
                          </div>
                          <div style={{ fontSize: '11.5px', color: 'var(--text-muted)', marginTop: '1px' }}>
                            {t === 'PJ' ? 'CNPJ + Razão Social' : 'CPF + Nome completo'}
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Documento */}
                <div className="field">
                  <label className="field__label">
                    {s1.tipo === 'PJ' ? 'CNPJ' : 'CPF'}
                    <span style={{ color: 'var(--coral-600)', marginLeft: 2 }}>*</span>
                  </label>
                  <input
                    className="field__input"
                    placeholder={s1.tipo === 'PJ' ? '00.000.000/0001-00' : '000.000.000-00'}
                    value={s1.documento}
                    onChange={e => {
                      const raw = e.target.value
                      setS1(p => ({
                        ...p,
                        documento: s1.tipo === 'PJ' ? fmtCNPJ(raw) : fmtCPF(raw),
                      }))
                    }}
                    inputMode="numeric"
                    maxLength={s1.tipo === 'PJ' ? 18 : 14}
                  />
                </div>

                {/* Nome / Razão Social */}
                <div className="field">
                  <label className="field__label">
                    {s1.tipo === 'PJ' ? 'Razão Social' : 'Nome Completo'}
                    <span style={{ color: 'var(--coral-600)', marginLeft: 2 }}>*</span>
                  </label>
                  <input
                    className="field__input"
                    placeholder={s1.tipo === 'PJ' ? 'Nome da empresa Ltda' : 'Nome conforme documento'}
                    value={s1.nome}
                    onChange={e => setS1(p => ({ ...p, nome: e.target.value }))}
                  />
                </div>

                {/* Nome Fantasia (apenas PJ) */}
                {s1.tipo === 'PJ' && (
                  <div className="field">
                    <label className="field__label">
                      Nome Fantasia
                      <span style={{ fontSize: '11px', color: 'var(--text-muted)', marginLeft: 6 }}>(opcional)</span>
                    </label>
                    <input
                      className="field__input"
                      placeholder="Como a empresa é conhecida"
                      value={s1.nomeFantasia}
                      onChange={e => setS1(p => ({ ...p, nomeFantasia: e.target.value }))}
                    />
                  </div>
                )}
              </div>
            )}

            {/* ─── PASSO 2 — Contatos ─────────────────────────────────────── */}
            {step === 2 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div>
                  <h2 style={{ fontSize: '18px', fontWeight: 700, margin: '0 0 4px', color: 'var(--text-primary)' }}>
                    Contatos
                  </h2>
                  <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: 0 }}>
                    Adicione ao menos 1 contato. Marque o contato principal.
                  </p>
                </div>

                {contatos.map((c, i) => (
                  <div key={i} style={{
                    padding: '16px',
                    border: c.principal ? '2px solid var(--stg-navy-800)' : '1px solid var(--border)',
                    borderRadius: '10px',
                    background: c.principal ? 'var(--stg-navy-50)' : '#fff',
                    display: 'flex', flexDirection: 'column', gap: '12px',
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-muted)' }}>
                          Contato {i + 1}
                        </span>
                        {c.principal && (
                          <span style={{
                            padding: '2px 8px', borderRadius: '20px', fontSize: '10.5px', fontWeight: 700,
                            background: 'var(--stg-navy-800)', color: '#fff',
                          }}>
                            Principal
                          </span>
                        )}
                      </div>
                      <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                        {!c.principal && (
                          <button
                            type="button"
                            onClick={() => setPrincipal(i)}
                            style={{
                              fontSize: '11px', padding: '3px 10px', border: '1px solid var(--border)',
                              borderRadius: '6px', cursor: 'pointer', background: '#fff',
                              color: 'var(--stg-navy-700)', fontFamily: 'inherit', fontWeight: 600,
                            }}
                          >
                            Definir como principal
                          </button>
                        )}
                        {contatos.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeContato(i)}
                            style={{
                              width: 28, height: 28, border: 'none', borderRadius: '6px',
                              cursor: 'pointer', background: 'var(--coral-50)',
                              color: 'var(--coral-600)', display: 'grid', placeItems: 'center',
                            }}
                          >
                            <Icon name="x" size={12} />
                          </button>
                        )}
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '160px 1fr', gap: '12px' }}>
                      <div className="field">
                        <label className="field__label">Tipo</label>
                        <select
                          className="field__input"
                          value={c.tipo}
                          onChange={e => updateContato(i, { tipo: e.target.value as ContatoForm['tipo'] })}
                        >
                          <option value="email">E-mail</option>
                          <option value="telefone">Telefone</option>
                          <option value="celular">Celular</option>
                        </select>
                      </div>
                      <div className="field">
                        <label className="field__label">
                          {c.tipo === 'email' ? 'Endereço de e-mail' : 'Número'}
                        </label>
                        <input
                          className="field__input"
                          placeholder={
                            c.tipo === 'email'
                              ? 'nome@empresa.com.br'
                              : c.tipo === 'celular'
                              ? '(00) 99999-9999'
                              : '(00) 3333-4444'
                          }
                          value={c.valor}
                          onChange={e => updateContato(i, { valor: e.target.value })}
                          type={c.tipo === 'email' ? 'email' : 'tel'}
                        />
                      </div>
                    </div>
                  </div>
                ))}

                <button
                  type="button"
                  onClick={addContato}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '8px',
                    padding: '10px 16px', border: '2px dashed var(--border)',
                    borderRadius: '10px', cursor: 'pointer', background: 'var(--gray-50)',
                    color: 'var(--stg-navy-700)', fontFamily: 'inherit', fontWeight: 600,
                    fontSize: '13px', width: '100%', justifyContent: 'center',
                  }}
                >
                  <Icon name="plus" size={14} />
                  Adicionar contato
                </button>
              </div>
            )}

            {/* ─── PASSO 3 — Endereço ─────────────────────────────────────── */}
            {step === 3 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div>
                  <h2 style={{ fontSize: '18px', fontWeight: 700, margin: '0 0 4px', color: 'var(--text-primary)' }}>
                    Endereço
                  </h2>
                  <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: 0 }}>
                    Informe o endereço principal do segurado.
                  </p>
                </div>

                {/* CEP + Logradouro */}
                <div style={{ display: 'grid', gridTemplateColumns: '150px 1fr', gap: '14px' }}>
                  <div className="field">
                    <label className="field__label">CEP <span style={{ color: 'var(--coral-600)' }}>*</span></label>
                    <input
                      className="field__input"
                      placeholder="00000-000"
                      value={s3.cep}
                      onChange={e => setS3(p => ({ ...p, cep: fmtCEP(e.target.value) }))}
                      inputMode="numeric"
                      maxLength={9}
                    />
                  </div>
                  <div className="field">
                    <label className="field__label">Logradouro <span style={{ color: 'var(--coral-600)' }}>*</span></label>
                    <input
                      className="field__input"
                      placeholder="Rua, Avenida, Alameda…"
                      value={s3.logradouro}
                      onChange={e => setS3(p => ({ ...p, logradouro: e.target.value }))}
                    />
                  </div>
                </div>

                {/* Número + Complemento */}
                <div style={{ display: 'grid', gridTemplateColumns: '120px 1fr', gap: '14px' }}>
                  <div className="field">
                    <label className="field__label">Número <span style={{ color: 'var(--coral-600)' }}>*</span></label>
                    <input
                      className="field__input"
                      placeholder="123"
                      value={s3.numero}
                      onChange={e => setS3(p => ({ ...p, numero: e.target.value }))}
                    />
                  </div>
                  <div className="field">
                    <label className="field__label">
                      Complemento
                      <span style={{ fontSize: '11px', color: 'var(--text-muted)', marginLeft: 6 }}>(opcional)</span>
                    </label>
                    <input
                      className="field__input"
                      placeholder="Sala 4, Bloco B…"
                      value={s3.complemento}
                      onChange={e => setS3(p => ({ ...p, complemento: e.target.value }))}
                    />
                  </div>
                </div>

                {/* Bairro */}
                <div className="field">
                  <label className="field__label">Bairro <span style={{ color: 'var(--coral-600)' }}>*</span></label>
                  <input
                    className="field__input"
                    placeholder="Centro, Jardins…"
                    value={s3.bairro}
                    onChange={e => setS3(p => ({ ...p, bairro: e.target.value }))}
                  />
                </div>

                {/* Cidade + UF */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 100px', gap: '14px' }}>
                  <div className="field">
                    <label className="field__label">Cidade <span style={{ color: 'var(--coral-600)' }}>*</span></label>
                    <input
                      className="field__input"
                      placeholder="São Paulo"
                      value={s3.cidade}
                      onChange={e => setS3(p => ({ ...p, cidade: e.target.value }))}
                    />
                  </div>
                  <div className="field">
                    <label className="field__label">UF <span style={{ color: 'var(--coral-600)' }}>*</span></label>
                    <select
                      className="field__input"
                      value={s3.uf}
                      onChange={e => setS3(p => ({ ...p, uf: e.target.value }))}
                    >
                      {UF_OPTIONS.map(uf => (
                        <option key={uf} value={uf}>{uf}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            )}

            {/* Mensagem de erro */}
            {error && (
              <div style={{
                marginTop: '16px', padding: '12px 16px',
                borderRadius: '8px', background: 'var(--coral-50)',
                border: '1px solid var(--coral-200)',
                color: 'var(--coral-700)', fontSize: '13px',
                display: 'flex', alignItems: 'center', gap: '8px',
              }}>
                <Icon name="alert" size={14} />
                {error}
              </div>
            )}

            {/* Botões de navegação */}
            <div style={{
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              marginTop: '28px', paddingTop: '20px', borderTop: '1px solid var(--border)',
            }}>
              <button
                type="button"
                onClick={step === 1 ? () => navigate('/segurados') : goBack}
                className="btn btn--ghost"
              >
                {step === 1 ? 'Cancelar' : '← Voltar'}
              </button>

              {step < 3 ? (
                <button type="button" onClick={goNext} className="btn btn--primary">
                  Próximo →
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleSubmit}
                  className="btn btn--primary"
                  disabled={submitting}
                  style={{ minWidth: 160 }}
                >
                  {submitting ? (
                    <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{
                        width: 14, height: 14, border: '2px solid rgba(255,255,255,0.4)',
                        borderTopColor: '#fff', borderRadius: '50%',
                        animation: 'spin 0.7s linear infinite', display: 'inline-block',
                      }} />
                      Cadastrando…
                    </span>
                  ) : (
                    <><Icon name="check" size={14} /> Cadastrar Segurado</>
                  )}
                </button>
              )}
            </div>
          </div>

          {/* Resumo (passos anteriores concluídos) */}
          {step > 1 && (
            <div style={{
              padding: '14px 18px', borderRadius: '10px',
              background: 'var(--gray-50)', border: '1px solid var(--border)',
              fontSize: '13px', color: 'var(--text-secondary)',
            }}>
              <strong style={{ color: 'var(--text-primary)' }}>Resumo:</strong>
              {' '}
              <span style={{
                padding: '2px 8px', borderRadius: '4px', marginRight: 6,
                background: 'var(--stg-navy-50)', color: 'var(--stg-navy-800)', fontWeight: 600,
              }}>
                {s1.tipo}
              </span>
              {s1.nome || '—'}
              {s1.documento && <span style={{ marginLeft: 8, fontFamily: 'var(--font-mono)', fontSize: '12px' }}>· {s1.documento}</span>}
              {step > 2 && contatos.length > 0 && (
                <span style={{ marginLeft: 10 }}>
                  · {contatos.length} contato{contatos.length > 1 ? 's' : ''}
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  )
}
