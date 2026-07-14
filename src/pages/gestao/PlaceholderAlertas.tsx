import React from 'react'
import { Sidebar } from '../../components/layout/Sidebar'
import { Topbar } from '../../components/layout/Topbar'
export default function PlaceholderAlertas() {
  return (
    <div className="app"><Sidebar />
      <div className="content">
        <Topbar crumbs={[{ label: 'Gestão' }, { label: 'Alertas Anti-Fraude' }]} />
        <div className="page" style={{ display:'flex',alignItems:'center',justifyContent:'center',minHeight:400 }}>
          <div style={{ textAlign:'center' }}>
            <div style={{ fontSize:64, marginBottom:16 }}>🚨</div>
            <h2 style={{ fontSize:22, fontWeight:700, color:'var(--stg-navy)', marginBottom:8 }}>Alertas Anti-Fraude</h2>
            <p style={{ fontSize:14, color:'#6b7280', maxWidth:360 }}>
              Este módulo está em desenvolvimento e será disponibilizado na <strong>Fase 7</strong>.
              Inclui detecção de padrões suspeitos, scoring de risco e alertas automáticos por sinistro.
            </p>
            <span style={{ display:'inline-block',marginTop:16,padding:'4px 14px',borderRadius:999,background:'#fef9c3',color:'#a16207',fontSize:12,fontWeight:700 }}>Em desenvolvimento · Fase 7</span>
          </div>
        </div>
      </div>
    </div>
  )
}
