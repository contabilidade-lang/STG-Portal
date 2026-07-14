import React from 'react'
import { useOutletContext, useNavigate } from 'react-router-dom'
import type { Apolice } from '../../../types/Apolice'
import { useSinistrosByApolice } from '../../../hooks/queries'
import { fmtBRL, fmtDate } from '../../../utils/format'
import type { StatusSinistro } from '../../../types/Sinistro'
import { IfCan } from '../../../components/auth'

interface Ctx { apolice: Apolice }

const STATUS_SIN: Record<StatusSinistro, { label: string; cls: string }> = {
  aviso:     { label: 'Aviso',      cls: 'badge--blue'  },
  regulacao: { label: 'Regulação',  cls: 'badge--amber' },
  aprovado:  { label: 'Aprovado',   cls: 'badge--sage'  },
  pago:      { label: 'Pago',       cls: 'badge--navy'  },
  negado:    { label: 'Negado',     cls: 'badge--terra' },
  reaberto:  { label: 'Reaberto',   cls: 'badge--amber' },
}

export default function TabSinistros() {
  const { apolice } = useOutletContext<Ctx>()
  const { data: sinistros = [], isLoading } = useSinistrosByApolice(apolice.id)
  const navigate = useNavigate()

  if (isLoading) return (
    <div className="tab-content">{[1,2].map(i => <div key={i} className="skeleton skeleton--kpi" />)}</div>
  )

  return (
    <div className="tab-content">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ fontWeight: 700, fontSize: 15, color: 'var(--stg-navy-900)' }}>
          Sinistros desta Apólice ({sinistros.length})
        </div>
        <IfCan perm="sinistro.criar">
          <button className="btn btn--primary btn--sm">+ Registrar Aviso</button>
        </IfCan>
      </div>

      {sinistros.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state__icon">✅</div>
          <div className="empty-state__title">Nenhum sinistro registrado</div>
          <div className="empty-state__sub">Esta apólice não possui sinistros até o momento.</div>
        </div>
      ) : (
        <table className="tbl">
          <thead>
            <tr>
              <th>Número</th>
              <th>Ocorrência</th>
              <th>Data</th>
              <th style={{ textAlign: 'right' }}>Reserva</th>
              <th style={{ textAlign: 'right' }}>Pago</th>
              <th style={{ textAlign: 'center' }}>Status</th>
            </tr>
          </thead>
          <tbody>
            {sinistros.map(sin => {
              const st = STATUS_SIN[sin.status]
              return (
                <tr key={sin.id}
                  style={{ cursor: 'pointer' }}
                  onClick={() => navigate(`/sinistros/${sin.id}`, {
                    state: { fromApolice: apolice.id, fromApoliceNumero: apolice.numero },
                  })}
                >
                  <td style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--stg-navy-800)' }}>
                    {sin.numero}
                  </td>
                  <td style={{ maxWidth: 280 }}>
                    <div style={{ fontWeight: 600, fontSize: 13 }}>{sin.tipoOcorrencia}</div>
                    {sin.localOcorrencia && (
                      <div style={{ fontSize: 11.5, color: 'var(--text-tertiary)', marginTop: 2 }}>{sin.localOcorrencia}</div>
                    )}
                  </td>
                  <td>{fmtDate(sin.dataOcorrencia)}</td>
                  <td style={{ textAlign: 'right', fontFamily: 'var(--font-mono)', fontWeight: 600 }}>
                    {fmtBRL(sin.valorReserva)}
                  </td>
                  <td style={{ textAlign: 'right', fontFamily: 'var(--font-mono)', color: sin.valorPago > 0 ? 'var(--emerald-600)' : 'var(--text-tertiary)' }}>
                    {sin.valorPago > 0 ? fmtBRL(sin.valorPago) : '—'}
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <span className={`badge ${st.cls}`}>
                      <span className="badge__dot" /> {st.label}
                    </span>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      )}
    </div>
  )
}
