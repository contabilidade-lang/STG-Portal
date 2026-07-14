import React from 'react'
import { useOutletContext, useNavigate } from 'react-router-dom'
import type { Apolice } from '../../../types/Apolice'
import { useTimelineByApolice, useCoberturasByApolice } from '../../../hooks/queries'
import { fmtBRL, fmtDate } from '../../../utils/format'

interface Ctx { apolice: Apolice }

export default function TabVisaoGeral() {
  const { apolice } = useOutletContext<Ctx>()
  const { data: timeline = [], isLoading: tlLoad } = useTimelineByApolice(apolice.id)
  const { data: coberturas = [] } = useCoberturasByApolice(apolice.id)
  const navigate = useNavigate()

  return (
    <div className="tab-content">
      {/* Resumo em dois painéis */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
        {/* Dados contratuais */}
        <div className="kpi" style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 12, padding: 24 }}>
          <div style={{ fontWeight: 700, fontSize: 13, color: 'var(--stg-navy-900)', marginBottom: 16 }}>Dados Contratuais</div>
          {[
            ['Produto',      apolice.produtoNome],
            ['Vigência',     `${fmtDate(apolice.vigenciaInicio)} → ${fmtDate(apolice.vigenciaFim)}`],
            ['Prêmio Total', fmtBRL(apolice.premioTotal)],
            ['Prêmio Líquido', fmtBRL(apolice.premioLiquido)],
            ['Parcelas',     `${apolice.numeroParcelas}x`],
            ['LMI',          fmtBRL(apolice.lmi)],
            ['LMG',          fmtBRL(apolice.lmg)],
            ['Emissão',      fmtDate(apolice.criadoEm)],
          ].map(([label, value]) => (
            <div key={label} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid var(--border-light, var(--border))', fontSize: 13 }}>
              <span style={{ color: 'var(--text-secondary)' }}>{label}</span>
              <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{value}</span>
            </div>
          ))}
        </div>

        {/* Coberturas resumidas */}
        <div className="kpi" style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 12, padding: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <span style={{ fontWeight: 700, fontSize: 13, color: 'var(--stg-navy-900)' }}>Coberturas Contratadas</span>
            <button className="btn btn--ghost btn--sm" onClick={() => navigate('coberturas')}>Ver todas</button>
          </div>
          {coberturas.slice(0, 4).map(cob => (
            <div key={cob.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid var(--border-light, var(--border))', fontSize: 13 }}>
              <span style={{ color: 'var(--text-secondary)' }}>{cob.tipo}</span>
              <span style={{ fontWeight: 600, fontFamily: 'var(--font-mono)', color: 'var(--text-primary)' }}>
                {fmtBRL(cob.lmi)}
              </span>
            </div>
          ))}
          {coberturas.length > 4 && (
            <div style={{ marginTop: 8, fontSize: 12, color: 'var(--text-tertiary)', textAlign: 'right' }}>
              +{coberturas.length - 4} cobertura(s)
            </div>
          )}
        </div>
      </div>

      {/* Timeline */}
      <div>
        <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--stg-navy-900)', marginBottom: 16 }}>
          Histórico da Apólice
        </div>
        {tlLoad ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {[1,2,3].map(i => <div key={i} className="skeleton skeleton--text" />)}
          </div>
        ) : timeline.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state__icon">📋</div>
            <div className="empty-state__title">Nenhum evento registrado</div>
          </div>
        ) : (
          <div className="timeline">
            {timeline.map((evt, idx) => (
              <div key={evt.id} className="timeline__item">
                <div className="timeline__line">
                  <div className={`timeline__dot timeline__dot--${evt.tipo}`} />
                  {idx < timeline.length - 1 && <div className="timeline__connector" />}
                </div>
                <div className="timeline__body">
                  <div className="timeline__title">{evt.titulo}</div>
                  <div className="timeline__desc">{evt.descricao}</div>
                  <div className="timeline__meta">{fmtDate(evt.data)}{evt.usuarioNome ? ` · ${evt.usuarioNome}` : ''}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
