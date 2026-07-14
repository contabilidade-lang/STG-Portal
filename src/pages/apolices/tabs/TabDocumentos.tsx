import React from 'react'
import { useOutletContext } from 'react-router-dom'
import type { Apolice } from '../../../types/Apolice'
import { fmtDate } from '../../../utils/format'

interface Ctx { apolice: Apolice }

interface DocEntry {
  id: string
  nome: string
  tipo: string
  tamanho: string
  data: string
}

// Documentos fixos da apólice (gerados na emissão) — não há service para isso pois é determinístico
function buildDocs(apolice: Apolice): DocEntry[] {
  return [
    { id: 'd1', nome: `Apólice_${apolice.numero}.pdf`,          tipo: 'PDF', tamanho: '284 KB', data: apolice.criadoEm },
    { id: 'd2', nome: `Condicoes_Gerais_${apolice.produtoId}.pdf`, tipo: 'PDF', tamanho: '1,2 MB', data: apolice.criadoEm },
    { id: 'd3', nome: `Bilhete_${apolice.numero}.pdf`,           tipo: 'PDF', tamanho: '98 KB',  data: apolice.criadoEm },
    { id: 'd4', nome: `NF_${apolice.numero}.xml`,                tipo: 'XML', tamanho: '12 KB',  data: apolice.criadoEm },
  ]
}

export default function TabDocumentos() {
  const { apolice } = useOutletContext<Ctx>()
  const docs = buildDocs(apolice)

  return (
    <div className="tab-content">
      <div style={{ fontWeight: 700, fontSize: 15, color: 'var(--stg-navy-900)' }}>
        Documentos da Apólice
      </div>

      <table className="tbl">
        <thead>
          <tr>
            <th>Arquivo</th>
            <th>Tipo</th>
            <th>Tamanho</th>
            <th>Emitido em</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {docs.map(doc => (
            <tr key={doc.id}>
              <td>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontSize: 18 }}>{doc.tipo === 'PDF' ? '📄' : '📋'}</span>
                  <span style={{ fontWeight: 600, fontSize: 13 }}>{doc.nome}</span>
                </div>
              </td>
              <td>
                <span className="badge badge--gray">{doc.tipo}</span>
              </td>
              <td style={{ color: 'var(--text-secondary)', fontSize: 12.5 }}>{doc.tamanho}</td>
              <td style={{ color: 'var(--text-secondary)', fontSize: 12.5 }}>{fmtDate(doc.data)}</td>
              <td>
                <button className="btn btn--ghost btn--sm">↓ Baixar</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
