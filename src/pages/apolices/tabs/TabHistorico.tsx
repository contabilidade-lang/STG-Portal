import React from 'react'
import { useOutletContext } from 'react-router-dom'
import type { Apolice } from '../../../types/Apolice'
import { useTimelineByApolice } from '../../../hooks/queries'
import { fmtDate } from '../../../utils/format'

interface Ctx { apolice: Apolice }

const TIPO_LABEL: Record<string, string> = {
  emissao:     'Emissão',
  endosso:     'Endosso',
  sinistro:    'Sinistro',
  renovacao:   'Renovação',
  cancelamento:'Cancelamento',
  pagamento:   'Pagamento',
  vencimento:  'Vencimento',
}

export default function TabHistorico() {
  const { apolice } = useOutletContext<Ctx>()
  const { data: timeline = [], isLoading } = useTimelineByApolice(apolice.id)

  if (isLoading) return (
    <div className="tab-content">{[1,2,3,4].map(i => <div key={i} className="skeleton skeleton--text" style={{ marginBottom: 12 }} />)}</div>
  )

  return (
    <div className="tab-content">
      <div style={{ fontWeight: 700, fontSize: 15, color: 'var(--stg-navy-900)' }}>
        Auditoria Completa — {timeline.length} evento(s)
      </div>

      {timeline.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state__icon">🗓️</div>
          <div className="empty-state__title">Nenhum evento registrado</div>
        </div>
      ) : (
        <table className="tbl">
          <thead>
            <tr>
              <th>Data</th>
              <th>Tipo</th>
              <th>Evento</th>
              <th>Detalhes</th>
              <th>Responsável</th>
            </tr>
          </thead>
          <tbody>
            {timeline.map(evt => (
              <tr key={evt.id}>
                <td style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text-secondary)' }}>
                  {fmtDate(evt.data)}
                </td>
                <td>
                  <span className={`badge badge--${
                    evt.tipo === 'emissao' ? 'sage' :
                    evt.tipo === 'sinistro' ? 'terra' :
                    evt.tipo === 'endosso' ? 'blue' :
                    evt.tipo === 'pagamento' ? 'sage' :
                    evt.tipo === 'vencimento' ? 'amber' : 'gray'
                  }`}>
                    {TIPO_LABEL[evt.tipo] ?? evt.tipo}
                  </span>
                </td>
                <td style={{ fontWeight: 600 }}>{evt.titulo}</td>
                <td style={{ color: 'var(--text-secondary)', fontSize: 12.5 }}>{evt.descricao}</td>
                <td style={{ color: 'var(--text-tertiary)', fontSize: 12 }}>{evt.usuarioNome ?? '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}
