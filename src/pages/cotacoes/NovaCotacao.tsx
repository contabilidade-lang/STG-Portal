import React from 'react'
import { useNavigate } from 'react-router-dom'
import { Sidebar } from '../../components/layout/Sidebar'
import { Topbar } from '../../components/layout/Topbar'
import { Icon } from '../../components/ui/Icon'
import { useWizardStore } from '../../stores/wizard.store'

const STEPS = [
  { n: 1, label: 'Dados do Segurado',      sub: 'Segurado e contato' },
  { n: 2, label: 'Informações do Seguro',  sub: 'Tipo de seguro e vigência' },
  { n: 3, label: 'Dados do Risco',         sub: 'Embarques, atividades e frota' },
  { n: 4, label: 'Coberturas & Prêmio',    sub: 'LMI, franquias, adicionais' },
  { n: 5, label: 'Subscrição & Resumo',    sub: 'Análise e prêmio' },
  { n: 6, label: 'Dados de Emissão',       sub: 'Contatos e faturamento' },
]

// ─── Mercadoria chips ──────────────────────────────────────────────────────────
const MERCS = [
  { t: 'Combustíveis e lubrificantes', on: true,  warn: true },
  { t: 'Produtos químicos',            on: true,  warn: false },
  { t: 'Alimentos e bebidas',          on: false, warn: false },
  { t: 'Cargas gerais',                on: true,  warn: false },
  { t: 'Materiais de construção',      on: false, warn: false },
  { t: 'Eletroeletrônicos',            on: false, warn: false },
  { t: 'Grãos',                        on: false, warn: false },
  { t: 'Produtos perigosos',           on: true,  warn: true },
]

// ─── Coberturas ───────────────────────────────────────────────────────────────
const COBERTURAS = [
  { n: 'Riscos Ambientais — Transporte Rodoviário', lmi: '600.000', franquia: '15% mín R$ 10.000', req: true, on: true,  premio: 'R$ 8.420' },
  { n: 'Danos morais',                               lmi: '600.000', franquia: '15% mín R$ 10.000', req: false, on: true, premio: 'R$ 3.180' },
  { n: 'Vazamento de produtos',                      lmi: '600.000', franquia: '15% mín R$ 10.000', req: false, on: true, premio: 'R$ 2.640' },
  { n: 'Custos de contenção e limpeza',              lmi: '300.000', franquia: '20% mín R$ 15.000', req: false, on: true, premio: 'R$ 1.480' },
  { n: 'Danos a terceiros por incêndio',             lmi: '500.000', franquia: '10% mín R$ 5.000',  req: false, on: true, premio: 'R$ 1.022' },
  { n: 'Responsabilidade civil ambiental estendida', lmi: '—',       franquia: '—',                 req: false, on: false, premio: '—' },
  { n: 'Custos de defesa em processos',              lmi: '—',       franquia: '—',                 req: false, on: false, premio: '—' },
]

// ─── Step 1 ────────────────────────────────────────────────────────────────────
const Step1 = () => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
    <div className="card" style={{ padding: '24px 28px' }}>
      <div className="card__label">Consulta CNPJ</div>
      <div style={{ display: 'flex', gap: '10px', marginBottom: '16px' }}>
        <input className="field__input" style={{ fontFamily: 'var(--font-mono)', flex: 1 }} defaultValue="11.325.330/0001-73" />
        <button className="btn btn--primary">Consultar</button>
      </div>
      <div style={{ padding: '16px', background: 'var(--stg-navy-50)', borderRadius: '10px', border: '1px solid var(--stg-navy-100)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontWeight: 700, fontSize: '15px' }}>STANG DISTRIBUIDORA DE PETRÓLEO LTDA</div>
            <div style={{ color: 'var(--text-secondary)', fontSize: '13px', marginTop: '2px', fontFamily: 'var(--font-mono)' }}>CNPJ 11.325.330/0001-73</div>
            <div style={{ color: 'var(--text-muted)', fontSize: '12px', marginTop: '4px' }}>CNAE: 4930-2/02 — Transportador rodoviário de cargas</div>
          </div>
          <div style={{ textAlign: 'right', flexShrink: 0, marginLeft: '20px' }}>
            <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase' }}>Score de risco</div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '40px', fontWeight: 700, color: 'var(--emerald-600)', lineHeight: 1, letterSpacing: '-0.02em' }}>72</div>
            <div style={{ fontSize: '11px', color: 'var(--emerald-600)' }}>/100 · Pré-aprovado</div>
          </div>
        </div>
      </div>
    </div>

    <div className="card" style={{ padding: '24px 28px' }}>
      <div className="card__label" style={{ marginBottom: '16px' }}>Dados do segurado</div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
        {[
          { l: 'Razão social',          v: 'Stang Distribuidora de Petróleo LTDA' },
          { l: 'Nome fantasia',         v: 'Stang Petróleo' },
          { l: 'E-mail do responsável', v: 'joao.stang@stpseguros.com.br' },
          { l: 'Telefone',              v: '(46) 99902-2630' },
          { l: 'CEP',                   v: '85501-006' },
          { l: 'Município / UF',        v: 'Pato Branco / PR' },
        ].map((f, i) => (
          <div key={i} className="field">
            <label className="field__label">{f.l}</label>
            <input className="field__input" defaultValue={f.v} />
          </div>
        ))}
      </div>
    </div>
  </div>
)

// ─── Step 2 ────────────────────────────────────────────────────────────────────
const Step2 = () => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
    <div className="card" style={{ padding: '24px 28px' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '20px' }}>
        {[
          { l: 'Ramo',    v: 'Responsabilidade Civil' },
          { l: 'Produto', v: 'RC Ambiental — Transporte' },
        ].map((f, i) => (
          <div key={i} className="field">
            <label className="field__label">{f.l}</label>
            <select className="field__input"><option>{f.v}</option></select>
          </div>
        ))}
      </div>

      <div className="card__label" style={{ marginBottom: '10px' }}>Modalidade</div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '20px' }}>
        {[
          { t: 'Ajustável e averbável',  rec: true,  desc: 'Limite máximo de indenização variável, com averbação por embarque' },
          { t: 'Somente averbável',      rec: false, desc: 'LMI fixo, com averbação obrigatória por embarque' },
        ].map((m, i) => (
          <div key={i} style={{
            padding: '16px 18px', borderRadius: '12px', cursor: 'pointer',
            border: `2px solid ${i === 0 ? 'var(--stg-blue-500)' : 'var(--border)'}`,
            background: i === 0 ? 'var(--stg-blue-50)' : '#fff',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
              <div style={{ width: '16px', height: '16px', borderRadius: '50%', border: `2px solid ${i === 0 ? 'var(--stg-blue-500)' : 'var(--border)'}`, background: i === 0 ? 'var(--stg-blue-500)' : 'transparent', display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                {i === 0 && <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#fff' }} />}
              </div>
              <span style={{ fontWeight: 600, fontSize: '13.5px' }}>{m.t}</span>
              {m.rec && <span style={{ padding: '2px 8px', background: 'var(--stg-blue-500)', color: '#fff', borderRadius: '100px', fontSize: '10px', fontWeight: 700 }}>Recomendado</span>}
            </div>
            <p style={{ margin: 0, fontSize: '12.5px', color: 'var(--text-secondary)', lineHeight: 1.5 }}>{m.desc}</p>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '14px' }}>
        {[
          { l: 'Início da vigência',  v: '09/07/2026' },
          { l: 'Fim da vigência',     v: '09/07/2027' },
          { l: 'Parcelamento',        v: '8x sem juros no boleto' },
        ].map((f, i) => (
          <div key={i} className="field">
            <label className="field__label">{f.l}</label>
            <input className="field__input" style={{ fontFamily: i < 2 ? 'var(--font-mono)' : 'inherit' }} defaultValue={f.v} />
          </div>
        ))}
      </div>
    </div>
  </div>
)

// ─── Step 3 — Dados do Risco ───────────────────────────────────────────────────
const Step3 = () => {
  const [mercs, setMercs] = useState(MERCS)
  const toggle = (i: number) => setMercs(m => m.map((c, idx) => idx === i ? { ...c, on: !c.on } : c))

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Atividade & operação */}
      <div className="card" style={{ padding: '24px 28px' }}>
        <div className="card__label">Atividade & operação</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
          <div className="field">
            <label className="field__label">Ramo de atuação <span style={{ color: 'var(--coral-600)' }}>*</span></label>
            <select className="field__input"><option>Transportador rodoviário de cargas</option></select>
          </div>
          <div className="field">
            <label className="field__label">Faturamento anual estimado <span style={{ color: 'var(--coral-600)' }}>*</span></label>
            <input className="field__input" style={{ fontFamily: 'var(--font-mono)' }} defaultValue="R$ 42.500.000,00" />
          </div>
        </div>

        <div className="field">
          <label className="field__label">Tipos de mercadoria transportada <span style={{ color: 'var(--coral-600)' }}>*</span></label>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '8px' }}>
            {mercs.map((c, i) => (
              <button key={i} onClick={() => toggle(i)} style={{
                padding: '6px 12px', borderRadius: '100px', cursor: 'pointer',
                border: c.on ? '1.5px solid var(--stg-navy-800)' : '1px solid var(--border-strong)',
                background: c.on ? 'var(--stg-navy-50)' : '#fff',
                color: c.on ? 'var(--stg-navy-800)' : 'var(--text-secondary)',
                fontSize: '12.5px', fontWeight: c.on ? 600 : 450,
                display: 'flex', alignItems: 'center', gap: '6px',
                fontFamily: 'inherit',
              }}>
                {c.on && <Icon name="check" size={12} />}
                {c.t}
                {c.warn && c.on && <span style={{ background: 'var(--amber-500)', width: '6px', height: '6px', borderRadius: '50%', marginLeft: '2px', flexShrink: 0 }} />}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Frota & operação */}
      <div className="card" style={{ padding: '24px 28px' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '18px' }}>
          <div>
            <div className="card__label" style={{ marginBottom: '2px' }}>Frota & operação</div>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Informações usadas para dimensionar coberturas e franquias</div>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: '16px', marginBottom: '20px' }}>
          {[
            { l: 'Nº de veículos próprios',    v: '24', ic: 'truck' as const },
            { l: 'Nº de veículos agregados',   v: '18', ic: 'truck' as const },
            { l: 'Nº de motoristas',           v: '38', ic: 'users' as const },
            { l: 'Embarques/mês (média)',       v: '420', ic: 'package' as const },
          ].map((k, i) => (
            <div key={i} style={{ padding: '16px', background: 'var(--bg-page)', border: '1px solid var(--border)', borderRadius: '10px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '10.5px', color: 'var(--text-muted)', letterSpacing: '0.08em', textTransform: 'uppercase', fontWeight: 600, marginBottom: '8px' }}>
                <Icon name={k.ic} size={12} /> {k.l}
              </div>
              <input
                className="num-tab"
                defaultValue={k.v}
                style={{ fontFamily: 'var(--font-display)', fontSize: '32px', letterSpacing: '-0.01em', lineHeight: 1, background: 'none', border: 'none', padding: 0, width: '100%', fontWeight: 800 }}
              />
            </div>
          ))}
        </div>

        <div className="field">
          <label className="field__label">Rotas principais <span style={{ color: 'var(--coral-600)' }}>*</span></label>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px', marginTop: '8px' }}>
            {[
              { a: 'Paraná', b: 'São Paulo',       pct: '42%' },
              { a: 'Paraná', b: 'Rio Grande do Sul', pct: '26%' },
              { a: 'Paraná', b: 'Santa Catarina',  pct: '18%' },
              { a: 'Paraná', b: 'Minas Gerais',    pct: '10%' },
              { a: 'Paraná', b: 'Mato Grosso',     pct: '4%' },
            ].map((r, i) => (
              <div key={i} style={{ padding: '10px 14px', background: '#fff', border: '1px solid var(--border-strong)', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Icon name="map" size={14} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
                <div style={{ flex: 1, fontSize: '12.5px' }}>
                  <span style={{ fontWeight: 500 }}>{r.a}</span>
                  <span style={{ color: 'var(--text-muted)', margin: '0 4px' }}>→</span>
                  <span style={{ fontWeight: 500 }}>{r.b}</span>
                </div>
                <span style={{ fontSize: '11px', color: 'var(--stg-navy-700)', fontWeight: 600, background: 'var(--stg-navy-50)', padding: '2px 7px', borderRadius: '100px', flexShrink: 0 }}>{r.pct}</span>
              </div>
            ))}
            <button style={{ padding: '10px 14px', background: 'transparent', border: '1px dashed var(--border-strong)', borderRadius: '8px', fontSize: '12.5px', color: 'var(--text-secondary)', cursor: 'pointer', fontFamily: 'inherit', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
              <Icon name="plus" size={12} /> Adicionar rota
            </button>
          </div>
        </div>
      </div>

      {/* Sinistralidade */}
      <div className="card" style={{ padding: '24px 28px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '18px' }}>
          <div className="card__label" style={{ marginBottom: 0 }}>Sinistralidade (últimos 5 anos)</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '5px 12px', background: 'var(--emerald-50)', color: 'var(--emerald-700)', borderRadius: '100px', fontSize: '11.5px', fontWeight: 600, border: '1px solid var(--emerald-100)' }}>
            <Icon name="verified" size={13} /> Histórico limpo · sem sinistros
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '12px' }}>
          {['2021', '2022', '2023', '2024', '2025'].map((y, i) => (
            <div key={i} style={{ padding: '12px', background: 'var(--bg-page)', border: '1px solid var(--border)', borderRadius: '8px', textAlign: 'center' }}>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', letterSpacing: '0.06em', fontWeight: 600 }}>{y}</div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '26px', marginTop: '4px', letterSpacing: '-0.01em', lineHeight: 1, color: 'var(--emerald-600)', fontWeight: 800 }}>0</div>
              <div style={{ fontSize: '10.5px', color: 'var(--text-muted)', marginTop: '2px' }}>sinistros</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// ─── Step 4 — Coberturas & Prêmio ─────────────────────────────────────────────
const Step4 = () => {
  const [coberturas, setCoberturas] = useState(COBERTURAS)
  const [lmi, setLmi] = useState(48) // slider %
  const toggle = (i: number) => {
    if (coberturas[i].req) return
    setCoberturas(c => c.map((x, idx) => idx === i ? { ...x, on: !x.on } : x))
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Vigência + Forma pagto */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px' }}>
        {[
          { label: 'Vigência',     content: <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><input className="field__input" style={{ fontFamily: 'var(--font-mono)', flex: 1, padding: '8px 10px' }} defaultValue="09/07/2026" /><span style={{ color: 'var(--text-muted)' }}>→</span><input className="field__input" style={{ fontFamily: 'var(--font-mono)', flex: 1, padding: '8px 10px' }} defaultValue="09/07/2027" /></div> },
          { label: 'Modalidade',   content: <select className="field__input"><option>Ajustável e averbável</option></select> },
          { label: 'Parcelamento', content: <select className="field__input"><option>8x sem juros no boleto</option></select> },
        ].map((c, i) => (
          <div key={i} className="card" style={{ padding: '18px 20px' }}>
            <div className="field">
              <label className="field__label">{c.label}</label>
              {c.content}
            </div>
          </div>
        ))}
      </div>

      {/* LMI slider */}
      <div className="card" style={{ padding: '24px 28px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '14px' }}>
          <div>
            <div className="card__label" style={{ marginBottom: '2px' }}>Limite Máximo de Indenização (LMI)</div>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Valor máximo garantido pela seguradora por evento</div>
          </div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: '40px', letterSpacing: '-0.01em', lineHeight: 1, fontWeight: 800 }} className="num-tab">
            <span style={{ fontSize: '18px', color: 'var(--text-muted)', verticalAlign: '6px', marginRight: '4px', fontFamily: 'var(--font-sans)', fontWeight: 400 }}>R$</span>
            600.000
          </div>
        </div>

        <div style={{ position: 'relative', padding: '18px 0 34px' }}>
          <div style={{ height: '6px', background: 'var(--border)', borderRadius: '100px', position: 'relative' }}>
            <div style={{ position: 'absolute', left: 0, top: 0, height: '100%', width: `${lmi}%`, background: 'var(--stg-navy-800)', borderRadius: '100px' }} />
            <input
              type="range" min={0} max={100} value={lmi} onChange={e => setLmi(Number(e.target.value))}
              style={{ position: 'absolute', inset: '-8px 0', width: '100%', opacity: 0, cursor: 'pointer', height: '22px' }}
            />
            <div style={{ position: 'absolute', left: `calc(${lmi}% - 11px)`, top: '50%', transform: 'translateY(-50%)', width: '22px', height: '22px', background: '#fff', border: '3px solid var(--stg-navy-900)', borderRadius: '50%', boxShadow: '0 2px 8px rgba(11,31,58,0.2)', pointerEvents: 'none' }} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '10px', fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
            <span>R$ 100k</span>
            <span>R$ 300k</span>
            <span style={{ color: 'var(--text-primary)', fontWeight: 700 }}>R$ 600k ✓</span>
            <span>R$ 1M</span>
            <span>R$ 1.25M</span>
          </div>
        </div>

        <div style={{ padding: '14px 16px', background: 'var(--emerald-50)', border: '1px solid var(--emerald-100)', borderRadius: '10px', display: 'flex', alignItems: 'center', gap: '10px', fontSize: '12.5px', color: 'var(--emerald-700)' }}>
          <Icon name="check" size={14} />
          <span><strong>LMI dentro do limite pré-aprovado</strong> para o score deste segurado (até R$ 800k). Emissão automática, sem necessidade de subscrição manual.</span>
        </div>
      </div>

      {/* Coberturas table */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ padding: '20px 28px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div className="card__label" style={{ marginBottom: '2px' }}>Coberturas</div>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Selecione as coberturas incluídas nesta apólice</div>
          </div>
          <div style={{ display: 'flex', gap: '8px', fontSize: '12px', color: 'var(--text-secondary)' }}>
            <span><strong style={{ color: 'var(--text-primary)' }}>{coberturas.filter(c => c.on).length}</strong> ativas</span>
            <span style={{ color: 'var(--text-muted)' }}>·</span>
            <span>{coberturas.filter(c => !c.on).length} disponíveis</span>
          </div>
        </div>
        <table className="tbl">
          <thead>
            <tr>
              <th style={{ width: '60px' }}></th>
              <th>Cobertura</th>
              <th style={{ width: '160px', textAlign: 'right' }}>LMI (R$)</th>
              <th style={{ width: '200px' }}>Franquia</th>
              <th style={{ width: '100px', textAlign: 'right' }}>Prêmio</th>
            </tr>
          </thead>
          <tbody>
            {coberturas.map((c, i) => (
              <tr key={i} style={{ opacity: c.on ? 1 : 0.5 }} onClick={() => toggle(i)}>
                <td>
                  <div style={{ width: '36px', height: '20px', background: c.on ? 'var(--stg-navy-800)' : 'var(--border-strong)', borderRadius: '100px', position: 'relative', cursor: c.req ? 'not-allowed' : 'pointer', transition: 'background 0.2s' }}>
                    <div style={{ position: 'absolute', top: '2px', left: c.on ? '18px' : '2px', width: '16px', height: '16px', background: '#fff', borderRadius: '50%', transition: 'left 0.2s' }} />
                  </div>
                </td>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontWeight: 500 }}>{c.n}</span>
                    {c.req && <span style={{ fontSize: '10px', color: 'var(--stg-navy-800)', background: 'var(--stg-navy-50)', padding: '1px 6px', borderRadius: '100px', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase' }}>Básica</span>}
                  </div>
                </td>
                <td className="num-tab" style={{ textAlign: 'right', fontFamily: 'var(--font-mono)', fontWeight: 500 }}>{c.lmi !== '—' ? `R$ ${c.lmi},00` : c.lmi}</td>
                <td style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--text-secondary)' }}>{c.franquia}</td>
                <td className="num-tab" style={{ textAlign: 'right', fontFamily: 'var(--font-mono)', fontWeight: 500, color: c.on ? 'var(--text-primary)' : 'var(--text-muted)' }}>{c.on ? c.premio : '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

// ─── Step 5 — Subscrição & Resumo ─────────────────────────────────────────────
const Step5 = () => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
    {/* Hero aprovação */}
    <div style={{ background: 'linear-gradient(135deg, #EDF1EE 0%, #DCE5DF 100%)', border: '1px solid #C8D8CC', borderRadius: '14px', padding: '24px 28px', display: 'flex', alignItems: 'center', gap: '20px' }}>
      <div style={{ width: '56px', height: '56px', borderRadius: '50%', background: '#059669', display: 'grid', placeItems: 'center', flexShrink: 0 }}>
        <Icon name="verified" size={28} style={{ color: '#fff' }} />
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: '11px', color: '#2D6A4F', letterSpacing: '0.14em', textTransform: 'uppercase', fontWeight: 700, marginBottom: '4px' }}>Subscrição aprovada automaticamente</div>
        <div style={{ fontFamily: 'var(--font-display)', fontSize: '26px', color: '#1B4332', letterSpacing: '-0.01em', lineHeight: 1.2 }}>
          Esta cotação passou em todos os critérios do motor de regras.
        </div>
        <div style={{ fontSize: '12.5px', color: '#2D6A4F', opacity: 0.8, marginTop: '6px' }}>
          Nenhuma revisão manual necessária · você pode gerar a apólice imediatamente após confirmação.
        </div>
      </div>
      <div style={{ textAlign: 'right', flexShrink: 0 }}>
        <div style={{ fontSize: '10.5px', color: '#2D6A4F', opacity: 0.7, letterSpacing: '0.06em', fontWeight: 600, textTransform: 'uppercase' }}>Válida até</div>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '17px', color: '#1B4332', fontWeight: 500, marginTop: '2px' }}>09/08/2026</div>
      </div>
    </div>

    {/* Summary grid */}
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
      {/* Segurado */}
      <div className="card" style={{ padding: '22px 24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '14px' }}>
          <div className="card__label" style={{ marginBottom: 0 }}>Segurado</div>
          <button style={{ background: 'none', border: 0, color: 'var(--stg-navy-700)', fontSize: '12px', fontWeight: 500, cursor: 'pointer' }}>Editar</button>
        </div>
        <div style={{ fontSize: '15px', fontWeight: 600 }}>STANG DISTRIBUIDORA DE PETRÓLEO LTDA</div>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '12.5px', color: 'var(--text-secondary)', marginTop: '4px' }}>CNPJ 11.325.330/0001-73</div>
        <hr style={{ border: 0, borderTop: '1px solid var(--border)', margin: '14px 0' }} />
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', fontSize: '12.5px' }}>
          {[
            { l: 'Atividade',    v: 'Transportador rodoviário' },
            { l: 'Faturamento',  v: 'R$ 42.500.000', mono: true },
            { l: 'Contato',      v: 'joao.stang@stpseguros.com.br' },
            { l: 'Local do risco', v: 'Pato Branco/PR' },
          ].map((r, i) => (
            <div key={i}>
              <div style={{ color: 'var(--text-muted)', fontSize: '11px', fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase' }}>{r.l}</div>
              <div style={{ marginTop: '2px', fontFamily: r.mono ? 'var(--font-mono)' : 'inherit' }}>{r.v}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Vigência */}
      <div className="card" style={{ padding: '22px 24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '14px' }}>
          <div className="card__label" style={{ marginBottom: 0 }}>Vigência & pagamento</div>
          <button style={{ background: 'none', border: 0, color: 'var(--stg-navy-700)', fontSize: '12px', fontWeight: 500, cursor: 'pointer' }}>Editar</button>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '16px' }}>
          <div>
            <div style={{ fontSize: '10.5px', color: 'var(--text-muted)', letterSpacing: '0.06em', fontWeight: 600, textTransform: 'uppercase' }}>Início</div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '22px', marginTop: '2px', letterSpacing: '-0.005em', fontWeight: 700 }}>09/07/2026</div>
          </div>
          <div style={{ flex: 1, height: '2px', background: 'var(--border-strong)', position: 'relative' }}>
            <div style={{ position: 'absolute', left: '50%', top: '-9px', transform: 'translateX(-50%)', background: 'var(--stg-navy-50)', padding: '2px 8px', borderRadius: '100px', fontSize: '10px', fontWeight: 700, color: 'var(--stg-navy-800)', letterSpacing: '0.1em', textTransform: 'uppercase', whiteSpace: 'nowrap' }}>12 meses</div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '10.5px', color: 'var(--text-muted)', letterSpacing: '0.06em', fontWeight: 600, textTransform: 'uppercase' }}>Fim</div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '22px', marginTop: '2px', letterSpacing: '-0.005em', fontWeight: 700 }}>09/07/2027</div>
          </div>
        </div>
        <hr style={{ border: 0, borderTop: '1px solid var(--border)', margin: '14px 0' }} />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ fontSize: '11px', color: 'var(--text-muted)', letterSpacing: '0.06em', fontWeight: 600, textTransform: 'uppercase' }}>Forma de pagamento</div>
            <div style={{ fontSize: '14px', marginTop: '3px' }}>Boleto bancário · 8x sem juros</div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '11px', color: 'var(--text-muted)', letterSpacing: '0.06em', fontWeight: 600, textTransform: 'uppercase' }}>Cada parcela</div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '18px', fontWeight: 500, marginTop: '2px' }}>R$ 2.247,26</div>
          </div>
        </div>
      </div>
    </div>

    {/* Coberturas resumo */}
    <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
      <div style={{ padding: '18px 24px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between' }}>
        <div className="card__label" style={{ marginBottom: 0 }}>Coberturas contratadas</div>
        <button style={{ background: 'none', border: 0, color: 'var(--stg-navy-700)', fontSize: '12px', fontWeight: 500, cursor: 'pointer' }}>Editar</button>
      </div>
      {[
        { n: 'Riscos Ambientais — Transporte Rodoviário', lmi: 'R$ 600.000', pct: 46.9 },
        { n: 'Danos morais',                              lmi: 'R$ 600.000', pct: 17.7 },
        { n: 'Vazamento de produtos',                     lmi: 'R$ 600.000', pct: 14.7 },
        { n: 'Custos de contenção e limpeza',             lmi: 'R$ 300.000', pct: 8.2 },
        { n: 'Danos a terceiros por incêndio',            lmi: 'R$ 500.000', pct: 5.7 },
      ].map((c, i, arr) => (
        <div key={i} style={{ padding: '14px 24px', borderBottom: i < arr.length - 1 ? '1px solid var(--border)' : 'none', display: 'grid', gridTemplateColumns: '1fr auto auto', gap: '20px', alignItems: 'center' }}>
          <div style={{ fontSize: '13.5px', fontWeight: 500 }}>{c.n}</div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '13px', color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>LMI {c.lmi}</div>
          <div style={{ width: '120px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ flex: 1, height: '6px', background: 'var(--border)', borderRadius: '100px', overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${c.pct}%`, background: 'var(--stg-navy-800)', borderRadius: '100px' }} />
            </div>
            <span style={{ fontSize: '11px', color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)', width: '36px', textAlign: 'right' }}>{c.pct}%</span>
          </div>
        </div>
      ))}
    </div>

    {/* Aceite */}
    <div className="card" style={{ padding: '18px 24px', display: 'flex', alignItems: 'center', gap: '14px', background: 'var(--stg-navy-50)', border: '1px solid var(--stg-navy-100)' }}>
      <div style={{ position: 'relative', display: 'inline-block', width: '40px', height: '22px', flexShrink: 0, cursor: 'pointer' }}>
        <span style={{ position: 'absolute', inset: 0, background: 'var(--stg-navy-800)', borderRadius: '100px' }} />
        <span style={{ position: 'absolute', top: '3px', left: '20px', width: '16px', height: '16px', background: '#fff', borderRadius: '50%' }} />
      </div>
      <div style={{ fontSize: '13px' }}>
        Li e aceito os{' '}
        <a href="#" style={{ color: 'var(--stg-navy-800)', fontWeight: 600, textDecoration: 'underline' }}>termos gerais</a>,
        as{' '}
        <a href="#" style={{ color: 'var(--stg-navy-800)', fontWeight: 600, textDecoration: 'underline' }}>condições particulares</a>
        {' '}e a{' '}
        <a href="#" style={{ color: 'var(--stg-navy-800)', fontWeight: 600, textDecoration: 'underline' }}>proposta de seguro</a>.
      </div>
    </div>
  </div>
)

// ─── Step 6 — Dados de Emissão ────────────────────────────────────────────────
const Step6 = () => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
    {/* Contatos da apólice */}
    <div className="card" style={{ padding: '24px 28px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '16px' }}>
        <div>
          <div className="card__label" style={{ marginBottom: '2px' }}>Contatos da apólice</div>
          <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Quem deve receber comunicados sobre esta apólice</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
        <div className="field">
          <label className="field__label">Responsável pelo seguro <span style={{ color: 'var(--coral-600)' }}>*</span></label>
          <input className="field__input" defaultValue="João Stang" />
        </div>
        <div className="field">
          <label className="field__label">Cargo</label>
          <input className="field__input" defaultValue="Diretor Financeiro" />
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px' }}>
        <div className="field">
          <label className="field__label">E-mail principal <span style={{ color: 'var(--coral-600)' }}>*</span></label>
          <input className="field__input" defaultValue="joao.stang@stpseguros.com.br" />
        </div>
        <div className="field">
          <label className="field__label">Telefone principal <span style={{ color: 'var(--coral-600)' }}>*</span></label>
          <input className="field__input" style={{ fontFamily: 'var(--font-mono)' }} defaultValue="(46) 99902-2630" />
        </div>
        <div className="field">
          <label className="field__label">Telefone alternativo</label>
          <input className="field__input" style={{ fontFamily: 'var(--font-mono)' }} placeholder="(00) 00000-0000" />
        </div>
      </div>

      <hr style={{ border: 0, borderTop: '1px solid var(--border)', margin: '20px 0 16px' }} />

      <div style={{ fontSize: '11.5px', color: 'var(--text-secondary)', fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: '10px' }}>Contatos adicionais</div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
        {[
          { n: 'Marina Pereira', r: 'Gestora de Operações',  e: 'marina@stang.com.br' },
          { n: 'Roberto Lima',   r: 'Contabilidade',         e: 'financeiro@stang.com.br' },
        ].map((c, i) => (
          <div key={i} style={{ padding: '10px 14px', background: 'var(--bg-page)', border: '1px solid var(--border)', borderRadius: '10px', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: 'var(--stg-navy-100)', color: 'var(--stg-navy-800)', display: 'grid', placeItems: 'center', fontSize: '11px', fontWeight: 700, flexShrink: 0 }}>
              {c.n.split(' ').map(w => w[0]).join('').slice(0, 2)}
            </div>
            <div>
              <div style={{ fontSize: '12.5px', fontWeight: 500 }}>{c.n}</div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{c.r} · {c.e}</div>
            </div>
            <button style={{ marginLeft: '4px', background: 'none', border: 0, color: 'var(--text-muted)', cursor: 'pointer', padding: '4px', display: 'grid', placeItems: 'center' }}>
              <Icon name="x" size={12} />
            </button>
          </div>
        ))}
        <button className="btn btn--ghost btn--sm"><Icon name="plus" size={11} /> Adicionar contato</button>
      </div>
    </div>

    {/* Faturamento & Entrega */}
    <div className="card" style={{ padding: '24px 28px' }}>
      <div className="card__label">Faturamento e entrega da apólice</div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
        <div className="field">
          <label className="field__label">Forma de pagamento <span style={{ color: 'var(--coral-600)' }}>*</span></label>
          <select className="field__input"><option>Boleto bancário</option></select>
        </div>
        <div className="field">
          <label className="field__label">Parcelamento <span style={{ color: 'var(--coral-600)' }}>*</span></label>
          <select className="field__input"><option>8× sem juros — R$ 2.247,26/mês</option></select>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '20px' }}>
        <div className="field">
          <label className="field__label">Dia de vencimento das parcelas</label>
          <select className="field__input"><option>Dia 15 de cada mês</option></select>
        </div>
        <div className="field">
          <label className="field__label">Enviar boletos para</label>
          <select className="field__input"><option>Contabilidade — financeiro@stang.com.br</option></select>
        </div>
      </div>

      <hr style={{ border: 0, borderTop: '1px solid var(--border)', margin: '0 0 16px' }} />

      <div style={{ fontSize: '11.5px', color: 'var(--text-secondary)', fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: '12px' }}>Entrega da apólice</div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
        {[
          { t: 'E-mail (PDF)',           d: 'Imediato após emissão',          ic: 'mail' as const,  on: true },
          { t: 'Portal do segurado',     d: 'Disponível na área logada',      ic: 'link' as const,  on: true },
          { t: 'Correios (via impressa)', d: '5-10 dias úteis · R$ 24',       ic: 'print' as const, on: false },
        ].map((c, i) => (
          <label key={i} style={{
            padding: '14px 16px',
            background: c.on ? 'var(--stg-navy-50)' : '#fff',
            border: `1.5px solid ${c.on ? 'var(--stg-navy-800)' : 'var(--border-strong)'}`,
            borderRadius: '10px', cursor: 'pointer',
            display: 'flex', flexDirection: 'column', gap: '8px',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: c.on ? 'var(--stg-navy-800)' : 'var(--bg-surface-2)', color: c.on ? '#fff' : 'var(--text-muted)', display: 'grid', placeItems: 'center' }}>
                <Icon name={c.ic} size={15} />
              </div>
              <div style={{ width: '20px', height: '20px', borderRadius: '5px', border: `1.5px solid ${c.on ? 'var(--stg-navy-800)' : 'var(--border-strong)'}`, background: c.on ? 'var(--stg-navy-800)' : '#fff', display: 'grid', placeItems: 'center' }}>
                {c.on && <Icon name="check" size={12} style={{ color: '#fff' }} />}
              </div>
            </div>
            <div>
              <div style={{ fontSize: '13px', fontWeight: 600 }}>{c.t}</div>
              <div style={{ fontSize: '11.5px', color: 'var(--text-muted)', marginTop: '1px' }}>{c.d}</div>
            </div>
          </label>
        ))}
      </div>
    </div>

    {/* Observações */}
    <div className="card" style={{ padding: '24px 28px' }}>
      <div className="card__label">Observações (opcional)</div>
      <textarea
        className="field__input"
        rows={3}
        style={{ width: '100%', resize: 'vertical', fontFamily: 'inherit', fontSize: '14px', padding: '12px 14px' }}
        placeholder="Notas internas para o backoffice STG ou para o próprio segurado. Não aparecem na apólice."
      />
      <div style={{ fontSize: '11.5px', color: 'var(--text-muted)', marginTop: '6px' }}>Máximo 500 caracteres · 0/500</div>
    </div>
  </div>
)

// ─── Premium panels ───────────────────────────────────────────────────────────
const PremiumPanel = ({ step }: { step: number }) => {
  if (step <= 2) {
    // Tips
    return (
      <div>
        <div style={{ fontSize: '10px', letterSpacing: '0.18em', textTransform: 'uppercase', opacity: 0.6, fontWeight: 700, marginBottom: '12px' }}>Dicas</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {[
            { t: 'CNPJ correto',     d: 'Use o CNPJ da matriz para consistência com a Receita Federal.' },
            { t: 'Score de risco',   d: 'Scores acima de 70 têm subscrição automática — processo mais rápido.' },
            { t: 'Grupo econômico', d: 'Informe CNPJs de outras empresas do grupo para análise consolidada.' },
          ].map((tip, i) => (
            <div key={i} style={{ padding: '12px 14px', background: 'rgba(255,255,255,0.06)', borderRadius: '10px' }}>
              <div style={{ fontWeight: 600, fontSize: '13px', marginBottom: '4px' }}>{tip.t}</div>
              <p style={{ margin: 0, fontSize: '12px', opacity: 0.7, lineHeight: 1.5 }}>{tip.d}</p>
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (step === 3) {
    return (
      <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: '52px', color: '#fff', lineHeight: 1, letterSpacing: '-0.02em', fontWeight: 800 }}>
            <span style={{ fontSize: '20px', color: 'var(--amber-500)', verticalAlign: '8px', marginRight: '4px', fontFamily: 'var(--font-sans)', fontWeight: 400 }}>R$</span>
            <span className="num-tab">14.820</span>
          </div>
          <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.6)', marginTop: '6px' }}>Prévia com base no risco declarado</div>
        </div>

        <div style={{ padding: '16px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }}>
          <div style={{ fontSize: '10.5px', letterSpacing: '0.14em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.55)', fontWeight: 600, marginBottom: '10px' }}>Composição estimada</div>
          {[
            { l: 'Prêmio líquido',     v: 'R$ 13.820' },
            { l: 'IOF (7,38%)',         v: 'R$ 1.020' },
            { l: 'Custo de emissão',   v: 'R$ 62' },
          ].map((r, i) => (
            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', fontSize: '12.5px', color: 'rgba(255,255,255,0.8)' }}>
              <span>{r.l}</span>
              <span className="num-tab" style={{ fontFamily: 'var(--font-mono)' }}>{r.v}</span>
            </div>
          ))}
        </div>

        <div style={{ padding: '14px 16px', background: 'rgba(201,169,97,0.12)', border: '1px solid rgba(201,169,97,0.3)', borderRadius: '10px', display: 'flex', gap: '10px' }}>
          <Icon name="sparkle" size={16} style={{ color: 'var(--amber-500)', flexShrink: 0, marginTop: '1px' }} />
          <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.85)', lineHeight: 1.5 }}>
            Score de risco <strong style={{ color: 'var(--amber-400)' }}>72/100</strong> permite pré-aprovação automática para LMI até R$ 800 mil.
          </div>
        </div>
      </div>
    )
  }

  if (step === 4) {
    return (
      <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: '58px', color: '#fff', lineHeight: 1, letterSpacing: '-0.02em', fontWeight: 800 }}>
            <span style={{ fontSize: '20px', color: 'var(--amber-500)', verticalAlign: '8px', marginRight: '4px', fontFamily: 'var(--font-sans)', fontWeight: 400 }}>R$</span>
            <span className="num-tab">17.978</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '8px' }}>
            <span style={{ padding: '2px 8px', background: 'rgba(107,138,123,0.25)', color: '#B8D4C6', fontSize: '11px', borderRadius: '100px', fontWeight: 600 }}>↗ + R$ 3.158</span>
            <span style={{ fontSize: '11.5px', color: 'rgba(255,255,255,0.5)' }}>vs. cotação-base</span>
          </div>
        </div>

        <div style={{ padding: '16px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }}>
          <div style={{ fontSize: '10.5px', letterSpacing: '0.14em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.55)', fontWeight: 600, marginBottom: '10px' }}>Detalhamento</div>
          {[
            { l: 'Prêmio líquido',  v: 'R$ 16.742,51' },
            { l: 'IOF (7,38%)',      v: 'R$ 1.235,60' },
            { l: 'Custo emissão',   v: 'R$ 0,00' },
          ].map((r, i) => (
            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', fontSize: '12.5px', color: 'rgba(255,255,255,0.8)' }}>
              <span>{r.l}</span>
              <span className="num-tab" style={{ fontFamily: 'var(--font-mono)' }}>{r.v}</span>
            </div>
          ))}
          <hr style={{ border: 0, borderTop: '1px solid rgba(255,255,255,0.1)', margin: '8px 0' }} />
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13.5px', color: '#fff', fontWeight: 600 }}>
            <span>Prêmio total</span>
            <span className="num-tab" style={{ fontFamily: 'var(--font-mono)' }}>R$ 17.978,11</span>
          </div>
        </div>

        <div style={{ padding: '14px 16px', background: 'rgba(201,169,97,0.12)', border: '1px solid rgba(201,169,97,0.3)', borderRadius: '10px' }}>
          <div style={{ fontSize: '11px', color: 'var(--amber-500)', letterSpacing: '0.1em', textTransform: 'uppercase', fontWeight: 700 }}>Sua comissão · 25%</div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: '28px', color: '#fff', lineHeight: 1, letterSpacing: '-0.01em', marginTop: '4px', fontWeight: 800 }} className="num-tab">R$ 4.494,52</div>
        </div>
      </div>
    )
  }

  if (step === 5) {
    return (
      <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
            <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: '#059669', display: 'grid', placeItems: 'center' }}>
              <Icon name="check" size={16} style={{ color: '#fff' }} />
            </div>
            <div style={{ fontSize: '13px', color: '#fff', fontWeight: 600 }}>Aprovada em subscrição</div>
          </div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: '52px', color: '#fff', lineHeight: 1, letterSpacing: '-0.02em', fontWeight: 800 }}>
            <span style={{ fontSize: '20px', color: 'var(--amber-500)', verticalAlign: '8px', marginRight: '4px', fontFamily: 'var(--font-sans)', fontWeight: 400 }}>R$</span>
            <span className="num-tab">17.978,11</span>
          </div>
          <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.55)', marginTop: '4px' }}>Prêmio total · IOF incluso</div>
        </div>

        <div style={{ padding: '16px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }}>
          <div style={{ fontSize: '10.5px', letterSpacing: '0.14em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.55)', fontWeight: 600, marginBottom: '10px' }}>Regras aplicadas</div>
          {[
            { t: 'Score do segurado',         r: '72/100' },
            { t: 'LMI vs. limite auto',        r: 'R$ 600k / R$ 800k' },
            { t: 'CNAE aceito',               r: '4930-2/02' },
            { t: 'Sinistralidade 5A',          r: '0 ocorrências' },
            { t: 'Rotas fora de zona vermelha', r: '5/5' },
          ].map((r, i) => (
            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 0', fontSize: '12px', color: 'rgba(255,255,255,0.85)' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Icon name="check" size={11} style={{ color: '#059669' }} /> {r.t}
              </span>
              <span style={{ fontFamily: 'var(--font-mono)', color: 'rgba(255,255,255,0.6)', fontSize: '11px' }}>{r.r}</span>
            </div>
          ))}
        </div>

        <div style={{ padding: '14px 16px', background: 'rgba(201,169,97,0.12)', border: '1px solid rgba(201,169,97,0.3)', borderRadius: '10px' }}>
          <div style={{ fontSize: '10.5px', color: 'var(--amber-500)', letterSpacing: '0.14em', textTransform: 'uppercase', fontWeight: 700, marginBottom: '4px' }}>Sua comissão</div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: '28px', color: '#fff', lineHeight: 1, letterSpacing: '-0.01em', fontWeight: 800 }} className="num-tab">R$ 4.494,52</div>
          <div style={{ fontSize: '11.5px', color: 'rgba(255,255,255,0.55)', marginTop: '2px' }}>25% do prêmio líquido</div>
        </div>
      </div>
    )
  }

  // Step 6
  return (
    <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
          <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: '#059669', display: 'grid', placeItems: 'center' }}>
            <Icon name="check" size={16} style={{ color: '#fff' }} />
          </div>
          <div style={{ fontSize: '13px', color: '#fff', fontWeight: 600 }}>Pronto para emissão</div>
        </div>
        <div style={{ fontFamily: 'var(--font-display)', fontSize: '52px', color: '#fff', lineHeight: 1, letterSpacing: '-0.02em', fontWeight: 800 }}>
          <span style={{ fontSize: '20px', color: 'var(--stg-blue-400)', verticalAlign: '8px', marginRight: '4px', fontFamily: 'var(--font-sans)', fontWeight: 400 }}>R$</span>
          <span className="num-tab">17.978,11</span>
        </div>
        <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.55)', marginTop: '4px' }}>Prêmio total confirmado</div>
      </div>

      <div style={{ padding: '16px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }}>
        <div style={{ fontSize: '10.5px', letterSpacing: '0.14em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.55)', fontWeight: 700, marginBottom: '12px' }}>Após a emissão</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {[
            { t: 'Proposta gerada (nº automático)', d: 'PDF enviado ao segurado' },
            { t: '1º boleto disponível',            d: 'Vencimento em 5 dias úteis' },
            { t: 'Comissão pré-lançada',            d: 'R$ 4.494,52 no seu extrato' },
            { t: 'Apólice ativa',                  d: 'A partir de 09/07/2026 · 24h' },
          ].map((s, i) => (
            <div key={i} style={{ display: 'flex', gap: '10px', alignItems: 'start' }}>
              <div style={{ width: '18px', height: '18px', borderRadius: '50%', background: 'rgba(75,123,245,0.2)', color: 'var(--stg-blue-400)', display: 'grid', placeItems: 'center', flexShrink: 0, marginTop: '1px', fontSize: '10px', fontFamily: 'var(--font-mono)', fontWeight: 700 }}>
                {i + 1}
              </div>
              <div>
                <div style={{ fontSize: '12.5px', color: '#fff', fontWeight: 500, lineHeight: 1.3 }}>{s.t}</div>
                <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.5)', marginTop: '1px', lineHeight: 1.4 }}>{s.d}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// ─── Main component ────────────────────────────────────────────────────────────
const STEP_COMPONENTS = [Step1, Step2, Step3, Step4, Step5, Step6]

// ─── Modal de rascunho ──────────────────────────────────────────────────────

function DraftModal({
  step,
  savedAt,
  onResume,
  onNew,
  onCancel,
}: {
  step: number
  savedAt: string
  onResume: () => void
  onNew: () => void
  onCancel: () => void
}) {
  const age = Math.floor((Date.now() - new Date(savedAt).getTime()) / 60000)
  const ageStr = age < 60 ? `${age} min atrás` : age < 1440 ? `${Math.floor(age / 60)}h atrás` : `${Math.floor(age / 1440)} dias atrás`

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 9000,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'rgba(0,0,0,0.5)',
    }}>
      <div style={{
        background: '#fff', borderRadius: 14, padding: '32px 36px',
        maxWidth: 440, width: '100%', boxShadow: '0 24px 60px rgba(0,0,0,0.2)',
        textAlign: 'center',
      }}>
        <div style={{ fontSize: 48, marginBottom: 16 }}>📋</div>
        <h2 style={{ fontSize: 20, fontWeight: 800, color: '#111827', margin: '0 0 8px' }}>
          Cotação em andamento
        </h2>
        <p style={{ fontSize: 14, color: '#6b7280', margin: '0 0 6px', lineHeight: 1.6 }}>
          Você tem uma cotação em andamento, iniciada <strong>{ageStr}</strong>
        </p>
        <p style={{ fontSize: 13, color: '#9ca3af', margin: '0 0 28px' }}>
          Passo <strong>{step}</strong> de 6 · RC Ambiental — Transporte
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <button
            onClick={onResume}
            style={{
              padding: '12px 20px', borderRadius: 8, border: 'none', cursor: 'pointer',
              background: 'var(--stg-navy, #1e3a5f)', color: '#fff',
              fontSize: 14, fontWeight: 700,
            }}
          >
            Continuar de onde parei
          </button>
          <button
            onClick={onNew}
            style={{
              padding: '12px 20px', borderRadius: 8, cursor: 'pointer',
              background: '#fff', color: '#374151',
              border: '1px solid #e5e7eb', fontSize: 14, fontWeight: 600,
            }}
          >
            Começar nova cotação
          </button>
          <button
            onClick={onCancel}
            style={{
              padding: '10px 20px', borderRadius: 8, cursor: 'pointer',
              background: 'none', color: '#9ca3af',
              border: 'none', fontSize: 13,
            }}
          >
            Cancelar
          </button>
        </div>
      </div>
    </div>
  )
}

// ─── Badge de rascunho salvo ────────────────────────────────────────────────

function DraftBadge({ savedAt }: { savedAt?: string }) {
  const [visible, setVisible] = React.useState(false)

  React.useEffect(() => {
    if (!savedAt) return
    setVisible(true)
    const t = setTimeout(() => setVisible(false), 3000)
    return () => clearTimeout(t)
  }, [savedAt])

  if (!visible || !savedAt) return null

  const time = new Date(savedAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })

  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 6,
      padding: '5px 10px', borderRadius: 8, fontSize: 12, fontWeight: 500,
      background: 'var(--emerald-50, #f0fdf4)', color: 'var(--emerald-700, #15803d)',
      border: '1px solid var(--emerald-100, #dcfce7)',
    }}>
      💾 Rascunho salvo às {time}
    </div>
  )
}

export default function NovaCotacao() {
  const navigate = useNavigate()
  const wizardStore = useWizardStore()

  const hasDraft = wizardStore.hasDraft() && wizardStore.getDraftAge() < 7
  const [showDraftModal, setShowDraftModal] = React.useState<boolean>(hasDraft)
  const [step, setStepLocal] = React.useState(hasDraft ? wizardStore.step : 1)

  function setStep(s: number | ((prev: number) => number)) {
    const next = typeof s === 'function' ? s(step) : s
    setStepLocal(next)
    wizardStore.setStep(next)
    wizardStore.updateDados({ _lastStep: next } as never)
  }

  function handleResumeDraft() {
    setStepLocal(wizardStore.step)
    setShowDraftModal(false)
  }

  function handleNewDraft() {
    wizardStore.reset()
    setStepLocal(1)
    setShowDraftModal(false)
  }

  function handleEmit() {
    wizardStore.reset()
    navigate('/proposta/43')
  }

  const CurrentStep = STEP_COMPONENTS[step - 1]

  return (
    <>
      {showDraftModal && (
        <DraftModal
          step={wizardStore.step}
          savedAt={wizardStore.savedAt ?? new Date().toISOString()}
          onResume={handleResumeDraft}
          onNew={handleNewDraft}
          onCancel={() => navigate('/cotacoes')}
        />
      )}
      <div className="app">
        <Sidebar />
        <div className="content">
          <Topbar
            crumbs={['Cotações', 'Nova cotação', 'RC Ambiental — Transporte']}
            actions={
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <DraftBadge savedAt={wizardStore.savedAt} />
                <button className="btn btn--ghost btn--sm" onClick={() => { wizardStore.reset(); navigate('/cotacoes') }}>
                  <Icon name="save" size={13} /> Salvar e sair
                </button>
              </div>
            }
          />

          <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '300px 1fr 340px', overflow: 'hidden' }}>
            {/* ── Left: stepper ── */}
            <div style={{ background: '#fff', borderRight: '1px solid var(--border)', padding: '32px 28px', display: 'flex', flexDirection: 'column', overflowY: 'auto' }}>
              <div style={{ fontSize: '10.5px', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: 600, marginBottom: '8px' }}>Nova cotação</div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '30px', marginBottom: '4px', letterSpacing: '-0.015em', lineHeight: 1.1, fontWeight: 800 }}>
                RC Ambiental<br />
                <em style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>Transporte.</em>
              </div>
              <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '28px' }}>
                Cotação <span style={{ fontFamily: 'var(--font-mono)' }}>#20282</span> · iniciada 09:42
              </div>

              {/* Stepper */}
              <div className="stepper">
                {STEPS.map(s => {
                  const state = s.n < step ? 'done' : s.n === step ? 'current' : ''
                  return (
                    <div key={s.n}
                      className={`stepper__item ${state ? `is-${state}` : ''}`}
                      style={{ cursor: s.n < step ? 'pointer' : 'default' }}
                      onClick={() => s.n < step && setStep(s.n)}>
                      <div className="stepper__num">
                        {state === 'done' ? <Icon name="check" size={12} /> : s.n}
                      </div>
                      <div>
                        <div className="stepper__title">{s.label}</div>
                        <div className="stepper__sub">{s.sub}</div>
                      </div>
                    </div>
                  )
                })}
              </div>

              <div style={{ marginTop: 'auto', padding: '14px', background: 'var(--bg-surface-2)', borderRadius: '10px', fontSize: '12px', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                <div style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px' }}>Precisa de ajuda?</div>
                Ligue <span style={{ fontFamily: 'var(--font-mono)' }}>0800 STG 2626</span> ou fale com seu gerente comercial.
              </div>
            </div>

            {/* ── Center: content ── */}
            <div style={{ padding: '40px 48px', overflowY: 'auto', background: 'var(--bg-page)' }}>
              <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: '32px' }}>
                <div>
                  <div style={{ fontSize: '10.5px', letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: 600 }}>
                    Passo {String(step).padStart(2, '0')} de 06
                  </div>
                  <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '38px', fontWeight: 800, letterSpacing: '-0.02em', margin: '6px 0 0', lineHeight: 1 }}>
                    {STEPS[step - 1].label}
                  </h1>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{ width: '180px', height: '6px', background: 'var(--border)', borderRadius: '100px', overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${(step / 6) * 100}%`, background: 'var(--stg-navy-800)', borderRadius: '100px', transition: 'width 0.3s' }} />
                  </div>
                  <div style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 500 }}>{Math.round((step / 6) * 100)}%</div>
                </div>
              </div>
              <CurrentStep />
            </div>

            {/* ── Right: premium panel ── */}
            <div style={{ background: 'var(--stg-navy-900)', color: '#fff', padding: '36px 28px', display: 'flex', flexDirection: 'column', position: 'relative', overflow: 'hidden' }}>
              <div style={{ position: 'absolute', top: '-100px', right: '-80px', width: '300px', height: '300px', background: 'radial-gradient(circle, rgba(201,169,97,0.15) 0%, transparent 60%)', pointerEvents: 'none' }} />
              <div style={{ fontSize: '10.5px', letterSpacing: '0.18em', textTransform: 'uppercase', color: 'var(--stg-blue-400)', fontWeight: 700 }}>Prêmio estimado</div>
              <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)', marginTop: '4px', marginBottom: '20px' }}>Atualizado em tempo real</div>
              <PremiumPanel step={step} />
            </div>
          </div>

          {/* Bottom nav bar */}
          <div style={{ padding: '16px 32px', borderTop: '1px solid var(--border)', background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
            <button className="btn btn--ghost" onClick={() => step > 1 ? setStep(s => s - 1) : navigate('/cotacoes')}>
              <Icon name="chevronLeft" size={14} /> Anterior
            </button>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button className="btn btn--ghost" onClick={() => { wizardStore.reset(); navigate('/cotacoes') }}>Salvar rascunho</button>
              <button
                className={step === 6 ? 'btn btn--accent' : 'btn btn--primary'}
                onClick={() => step < 6 ? setStep(s => s + 1) : handleEmit()}
              >
                {step === 6 ? (
                  <><Icon name="verified" size={14} /> Emitir cotação</>
                ) : (
                  <>Próximo <Icon name="chevronRight" size={14} /></>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
