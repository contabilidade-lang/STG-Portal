import React from 'react'
import { useOutletContext } from 'react-router-dom'
import type { Apolice } from '../../../types/Apolice'
import { useCoberturasByApolice } from '../../../hooks/queries'
import { fmtBRL } from '../../../utils/format'

interface Ctx { apolice: Apolice }

export default function TabCoberturas() {
  const { apolice } = useOutletContext<Ctx>()
  const { data: coberturas = [], isLoading } = useCoberturasByApolice(apolice.id)

  if (isLoading) return (
    <div className="tab-content">
      {[1,2,3,4].map(i => <div key={i} className="skeleton skeleton--kpi" />)}
    </div>
  )

  return (
    <div className="tab-content">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div style={{ fontWeight: 700, fontSize: 15, color: 'var(--stg-navy-900)' }}>Coberturas Contratadas</div>
          <div style={{ fontSize: 12, color: 'var(--text-tertiary)', marginTop: 2 }}>
            {coberturas.length} cobertura(s) · apólice {apolice.numero}
          </div>
        </div>
      </div>

      <table className="tbl">
        <thead>
          <tr>
            <th>Cobertura</th>
            <th style={{ textAlign: 'right' }}>LMI</th>
            <th style={{ textAlign: 'right' }}>LMG</th>
            <th style={{ textAlign: 'right' }}>Franquia</th>
            <th>Cláusulas</th>
            <th style={{ textAlign: 'center' }}>Situação</th>
          </tr>
        </thead>
        <tbody>
          {coberturas.map(cob => (
            <tr key={cob.id}>
              <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{cob.tipo}</td>
              <td style={{ textAlign: 'right', fontFamily: 'var(--font-mono)', fontWeight: 600 }}>
                {fmtBRL(cob.lmi)}
              </td>
              <td style={{ textAlign: 'right', fontFamily: 'var(--font-mono)' }}>
                {fmtBRL(cob.lmg)}
              </td>
              <td style={{ textAlign: 'right', fontFamily: 'var(--font-mono)', color: 'var(--text-secondary)' }}>
                {cob.franquia === 0 ? '—' : fmtBRL(cob.franquia)}
              </td>
              <td style={{ fontSize: 12, color: 'var(--text-tertiary)' }}>
                {cob.clausulas.join(', ')}
              </td>
              <td style={{ textAlign: 'center' }}>
                <span className={`badge ${cob.ativa ? 'badge--sage' : 'badge--gray'}`}>
                  {cob.ativa ? 'Ativa' : 'Inativa'}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {coberturas.length === 0 && (
        <div className="empty-state">
          <div className="empty-state__icon">🛡️</div>
          <div className="empty-state__title">Nenhuma cobertura cadastrada</div>
        </div>
      )}
    </div>
  )
}
