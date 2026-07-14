import React from 'react'
import { useOutletContext } from 'react-router-dom'
import type { Apolice } from '../../../types/Apolice'
import { useEndossosByApolice } from '../../../hooks/queries'
import { fmtBRL, fmtDate } from '../../../utils/format'
import type { StatusEndosso } from '../../../types/Endosso'
import { IfCan } from '../../../components/auth'

interface Ctx { apolice: Apolice }

const STATUS_END: Record<StatusEndosso, { label: string; cls: string }> = {
  solicitado: { label: 'Solicitado',  cls: 'badge--blue'  },
  em_analise: { label: 'Em Análise',  cls: 'badge--amber' },
  aprovado:   { label: 'Aprovado',    cls: 'badge--sage'  },
  recusado:   { label: 'Recusado',    cls: 'badge--terra' },
  emitido:    { label: 'Emitido',     cls: 'badge--navy'  },
}

export default function TabEndossos() {
  const { apolice } = useOutletContext<Ctx>()
  const { data: endossos = [], isLoading } = useEndossosByApolice(apolice.id)

  if (isLoading) return (
    <div className="tab-content">{[1,2].map(i => <div key={i} className="skeleton skeleton--kpi" />)}</div>
  )

  return (
    <div className="tab-content">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ fontWeight: 700, fontSize: 15, color: 'var(--stg-navy-900)' }}>
          Endossos ({endossos.length})
        </div>
        <IfCan perm="endosso.solicitar">
          <button className="btn btn--primary btn--sm">+ Solicitar Endosso</button>
        </IfCan>
      </div>

      {endossos.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state__icon">📝</div>
          <div className="empty-state__title">Nenhum endosso registrado</div>
          <div className="empty-state__sub">Esta apólice não possui alterações por endosso.</div>
        </div>
      ) : (
        <div className="timeline">
          {endossos.map((end, idx) => {
            const st = STATUS_END[end.status]
            return (
              <div key={end.id} className="timeline__item">
                <div className="timeline__line">
                  <div className="timeline__dot timeline__dot--endosso" />
                  {idx < endossos.length - 1 && <div className="timeline__connector" />}
                </div>
                <div className="timeline__body">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                      <div className="timeline__title">{end.numero} · {end.tipo}</div>
                      <div className="timeline__desc">{end.descricao}</div>
                      <div className="timeline__meta">
                        Solicitado: {fmtDate(end.dataSolicitacao)}
                        {end.dataEmissao ? ` · Emitido: ${fmtDate(end.dataEmissao)}` : ''}
                        {' '}· {end.responsavelNome}
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexShrink: 0, marginLeft: 16 }}>
                      {end.valorAlteracao !== 0 && (
                        <span style={{
                          fontFamily: 'var(--font-mono)', fontSize: 13, fontWeight: 700,
                          color: end.valorAlteracao > 0 ? 'var(--coral-600)' : 'var(--emerald-600)',
                        }}>
                          {end.valorAlteracao > 0 ? '+' : ''}{fmtBRL(end.valorAlteracao)}
                        </span>
                      )}
                      <span className={`badge ${st.cls}`}>{st.label}</span>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
