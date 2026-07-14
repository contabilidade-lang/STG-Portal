import React from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Sidebar } from '../../components/layout/Sidebar'
import { Topbar } from '../../components/layout/Topbar'
import { Icon } from '../../components/ui/Icon'

const COBERTURAS = [
  { n: 'RISCOS AMBIENTAIS — TRANSPORTE RODOVIÁRIO', is: 'R$ 600.000,00', fr: '15% mín R$ 10.000,00', pct: 47, base: true },
  { n: 'COBERTURA ADICIONAL — DANOS MORAIS',        is: 'R$ 600.000,00', fr: '15% mín R$ 10.000,00', pct: 18 },
  { n: 'COBERTURA ADICIONAL — VAZAMENTO DE PRODUTOS', is: 'R$ 600.000,00', fr: '15% mín R$ 10.000,00', pct: 15 },
  { n: 'COBERTURA ADICIONAL — CUSTOS DE CONTENÇÃO E LIMPEZA', is: 'R$ 300.000,00', fr: '20% mín R$ 15.000,00', pct: 8 },
  { n: 'COBERTURA ADICIONAL — DANOS A TERCEIROS POR INCÊNDIO', is: 'R$ 500.000,00', fr: '10% mín R$ 5.000,00', pct: 6 },
]

export default function Proposta() {
  const navigate = useNavigate()
  const { id } = useParams()

  return (
    <div className="app">
      <Sidebar />
      <div className="content">
        <Topbar
          crumbs={['Cotações', `Proposta ${id ?? '43'}`]}
          actions={
            <>
              <button className="btn btn--ghost btn--sm"><Icon name="print" size={13} /> Imprimir</button>
              <button className="btn btn--ghost btn--sm"><Icon name="mail" size={13} /> Enviar por e-mail</button>
              <button className="btn btn--ghost btn--sm"><Icon name="download" size={13} /> Baixar PDF</button>
              <button className="btn btn--accent btn--sm" onClick={() => navigate('/apolices/202816-A')}>
                <Icon name="verified" size={14} /> Gerar apólice
              </button>
            </>
          }
        />

        <div className="page" style={{ overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <button
            onClick={() => navigate('/cotacoes')}
            style={{ background: 'none', border: 0, color: 'var(--text-secondary)', fontSize: '12.5px', display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer', padding: 0, alignSelf: 'flex-start' }}>
            <Icon name="chevronLeft" size={13} /> Voltar para listagem
          </button>

          {/* ── Header hero ── */}
          <div style={{
            background: 'linear-gradient(135deg, #0B1F3A 0%, #142B4F 100%)',
            color: '#fff', borderRadius: '18px', padding: '32px 36px',
            position: 'relative', overflow: 'hidden',
          }}>
            <div style={{ position: 'absolute', top: '-100px', right: '-40px', width: '400px', height: '400px', background: 'radial-gradient(circle, rgba(201,169,97,0.15) 0%, transparent 55%)', pointerEvents: 'none' }} />

            <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr 1fr 1fr', gap: '32px', position: 'relative' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                  <span style={{ padding: '3px 10px', background: 'var(--stg-blue-500)', color: '#fff', fontSize: '10.5px', letterSpacing: '0.14em', textTransform: 'uppercase', fontWeight: 700, borderRadius: '100px' }}>
                    Proposta {id ?? '43'} · Emitida
                  </span>
                  <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)', fontFamily: 'var(--font-mono)' }}>#20281</span>
                </div>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: '40px', lineHeight: 1.05, letterSpacing: '-0.02em', fontWeight: 800 }}>
                  Riscos Ambientais<br />
                  <em style={{ color: 'var(--stg-blue-400)', fontWeight: 500 }}>Transporte</em>{' '}
                  <span style={{ color: 'rgba(255,255,255,0.5)' }}>Rodoviário</span>
                </div>
                <div style={{ fontSize: '13.5px', color: 'rgba(255,255,255,0.65)', marginTop: '12px' }}>
                  Stang Distribuidora de Petróleo LTDA · vigência 09/07/2026 – 09/07/2027
                </div>
              </div>

              <div>
                <div style={{ fontSize: '10.5px', color: 'rgba(255,255,255,0.5)', letterSpacing: '0.14em', textTransform: 'uppercase', fontWeight: 600 }}>LMI</div>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: '36px', marginTop: '6px', lineHeight: 1, fontWeight: 800 }} className="num-tab">
                  <span style={{ fontSize: '16px', color: 'rgba(255,255,255,0.5)', verticalAlign: '6px', marginRight: '4px', fontFamily: 'var(--font-sans)', fontWeight: 400 }}>R$</span>
                  600.000
                </div>
              </div>

              <div>
                <div style={{ fontSize: '10.5px', color: 'rgba(255,255,255,0.5)', letterSpacing: '0.14em', textTransform: 'uppercase', fontWeight: 600 }}>LMG</div>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: '36px', marginTop: '6px', lineHeight: 1, fontWeight: 800 }} className="num-tab">
                  <span style={{ fontSize: '16px', color: 'rgba(255,255,255,0.5)', verticalAlign: '6px', marginRight: '4px', fontFamily: 'var(--font-sans)', fontWeight: 400 }}>R$</span>
                  600.000
                </div>
              </div>

              <div style={{ padding: '18px 22px', background: 'rgba(201,169,97,0.15)', border: '1px solid rgba(201,169,97,0.3)', borderRadius: '12px' }}>
                <div style={{ fontSize: '10.5px', color: 'var(--stg-blue-400)', letterSpacing: '0.14em', textTransform: 'uppercase', fontWeight: 700 }}>Prêmio total</div>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: '36px', marginTop: '4px', lineHeight: 1, color: '#fff', fontWeight: 800 }} className="num-tab">
                  <span style={{ fontSize: '16px', color: 'var(--stg-blue-400)', verticalAlign: '6px', marginRight: '4px', fontFamily: 'var(--font-sans)', fontWeight: 400 }}>R$</span>
                  17.978
                </div>
                <div style={{ fontSize: '11.5px', color: 'rgba(255,255,255,0.55)', marginTop: '4px' }}>Líquido R$ 16.742,51 · IOF R$ 1.235,60</div>
              </div>
            </div>
          </div>

          {/* ── Info grid ── */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            {/* Segurado */}
            <div className="card" style={{ padding: '22px 26px' }}>
              <div className="card__label">Dados do segurado</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '18px 20px', marginTop: '6px' }}>
                <div>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)', letterSpacing: '0.06em', fontWeight: 600, textTransform: 'uppercase' }}>CPF/CNPJ</div>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: '14px', marginTop: '3px' }}>11.325.330/0001-73</div>
                </div>
                <div>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)', letterSpacing: '0.06em', fontWeight: 600, textTransform: 'uppercase' }}>Atividade</div>
                  <div style={{ fontSize: '14px', marginTop: '3px' }}>Transportador</div>
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)', letterSpacing: '0.06em', fontWeight: 600, textTransform: 'uppercase' }}>Nome do segurado</div>
                  <div style={{ fontSize: '15px', marginTop: '3px', fontWeight: 600 }}>STANG DISTRIBUIDORA DE PETRÓLEO LTDA</div>
                </div>
                <div>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)', letterSpacing: '0.06em', fontWeight: 600, textTransform: 'uppercase' }}>E-mail</div>
                  <div style={{ fontSize: '13px', marginTop: '3px' }}>joao.stang@stpseguros.com.br</div>
                </div>
                <div>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)', letterSpacing: '0.06em', fontWeight: 600, textTransform: 'uppercase' }}>Telefone</div>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: '13px', marginTop: '3px' }}>(46) 99902-2630</div>
                </div>
              </div>
            </div>

            {/* Corretor */}
            <div className="card" style={{ padding: '22px 26px' }}>
              <div className="card__label">Corretor</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '18px 20px', marginTop: '6px' }}>
                <div style={{ gridColumn: '1 / -1' }}>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)', letterSpacing: '0.06em', fontWeight: 600, textTransform: 'uppercase' }}>Corretor</div>
                  <div style={{ fontSize: '15px', marginTop: '3px', fontWeight: 600 }}>Intact Corretores e Agentes de Seguros LTDA</div>
                </div>
                <div>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)', letterSpacing: '0.06em', fontWeight: 600, textTransform: 'uppercase' }}>E-mail</div>
                  <div style={{ fontSize: '13px', marginTop: '3px' }}>intactseguros@hotmail.com</div>
                </div>
                <div>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)', letterSpacing: '0.06em', fontWeight: 600, textTransform: 'uppercase' }}>Telefone</div>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: '13px', marginTop: '3px' }}>(46) 99999-9999</div>
                </div>
                <div>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)', letterSpacing: '0.06em', fontWeight: 600, textTransform: 'uppercase' }}>Comissão</div>
                  <div style={{ fontSize: '15px', marginTop: '3px', fontWeight: 600, color: 'var(--amber-600)' }}>25,00% · R$ 4.494,52</div>
                </div>
                <div>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)', letterSpacing: '0.06em', fontWeight: 600, textTransform: 'uppercase' }}>Origem</div>
                  <div style={{ fontSize: '13px', marginTop: '3px' }}>Corretor Master · Portal</div>
                </div>
              </div>
            </div>
          </div>

          {/* ── Coberturas ── */}
          <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
            <div style={{ padding: '20px 26px 16px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
              <div>
                <div className="card__label" style={{ marginBottom: '2px' }}>Coberturas adicionais</div>
                <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>5 coberturas ativas · totalizando R$ 2.600.000 em LMI</div>
              </div>
              <button className="btn btn--ghost btn--sm">Ver detalhamento completo</button>
            </div>

            {COBERTURAS.map((c, i) => (
              <div key={i} style={{ padding: '16px 26px', borderBottom: i < COBERTURAS.length - 1 ? '1px solid var(--border)' : 'none', display: 'grid', gridTemplateColumns: '1fr auto', gap: '24px', alignItems: 'start' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                    <span style={{ fontSize: '13.5px', fontWeight: 600, letterSpacing: '0.02em' }}>{c.n}</span>
                    {c.base && <span style={{ fontSize: '10px', color: 'var(--stg-navy-800)', background: 'var(--stg-navy-50)', padding: '2px 7px', borderRadius: '100px', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase' }}>Básica</span>}
                  </div>
                  <div style={{ fontSize: '11.5px', color: 'var(--text-muted)', letterSpacing: '0.02em' }}>FRANQUIA · {c.fr}</div>
                </div>
                <div style={{ textAlign: 'right', minWidth: '160px' }}>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)', letterSpacing: '0.08em', fontWeight: 600, textTransform: 'uppercase' }}>I.S.</div>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: '16px', fontWeight: 500, marginTop: '2px' }}>{c.is}</div>
                </div>
              </div>
            ))}
          </div>

          {/* ── Footer sticky strip ── */}
          <div style={{ padding: '18px 26px', background: 'var(--stg-navy-900)', color: '#fff', borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '20px' }}>
            <div>
              <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.5)', letterSpacing: '0.14em', textTransform: 'uppercase', fontWeight: 600 }}>Status da proposta</div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '22px', marginTop: '3px', lineHeight: 1, fontWeight: 700 }}>
                Proposta {id ?? '43'} <em style={{ color: 'var(--stg-blue-400)', fontWeight: 500 }}>emitida</em>
              </div>
            </div>
            <div style={{ marginLeft: 'auto', display: 'flex', gap: '10px' }}>
              <button className="btn btn--ghost" style={{ color: '#fff', borderColor: 'rgba(255,255,255,0.2)' }}>Enviar ao segurado</button>
              <button className="btn btn--accent" onClick={() => navigate('/apolices/202816-A')}>
                <Icon name="verified" size={14} /> Gerar apólice
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
