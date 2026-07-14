import React from 'react'
import { Sidebar } from '../../components/layout/Sidebar'
import { Topbar } from '../../components/layout/Topbar'
export default function PlaceholderNotificacoes() {
  return (
    <div className="app"><Sidebar />
      <div className="content">
        <Topbar crumbs={[{ label: 'Perfil' }, { label: 'Notificações' }]} />
        <div className="page" style={{ display:'flex',alignItems:'center',justifyContent:'center',minHeight:400 }}>
          <div style={{ textAlign:'center' }}>
            <div style={{ fontSize:64, marginBottom:16 }}>🔔</div>
            <h2 style={{ fontSize:22, fontWeight:700, color:'var(--stg-navy)', marginBottom:8 }}>Preferências de Notificação</h2>
            <p style={{ fontSize:14, color:'#6b7280', maxWidth:360 }}>
              Este módulo está em desenvolvimento e será disponibilizado na <strong>Fase 5</strong>.
              Inclui configuração de alertas por e-mail, push e SMS para eventos importantes.
            </p>
            <span style={{ display:'inline-block',marginTop:16,padding:'4px 14px',borderRadius:999,background:'#dbeafe',color:'#1d4ed8',fontSize:12,fontWeight:700 }}>Em desenvolvimento · Fase 5</span>
          </div>
        </div>
      </div>
    </div>
  )
}
