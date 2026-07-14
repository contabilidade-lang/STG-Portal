import React from 'react'
import { Sidebar } from '../../components/layout/Sidebar'
import { Topbar } from '../../components/layout/Topbar'
import { Icon } from '../../components/ui/Icon'
import { ConfigNav } from './ConfigPerfil'

const users = [
  { name: 'Gean Intact', email: 'gean@intactseguros.com.br', role: 'Corretor Master', last: 'Agora', st: 'Online', stc: 'sage', initials: 'GI', grad: ['#4B7BF5', '#2952C7'], isMe: true },
  { name: 'Luísa Andrade', email: 'luisa@intactseguros.com.br', role: 'Corretor Assistente', last: 'Hoje, 09:12', st: 'Ativo', stc: 'sage', initials: 'LA', grad: ['#059669', '#047857'] },
  { name: 'Marcos Pinheiro', email: 'marcos@intactseguros.com.br', role: 'Corretor Assistente', last: 'Ontem', st: 'Ativo', stc: 'sage', initials: 'MP', grad: ['#8B5CF6', '#7C3AED'] },
  { name: 'Julia Costa', email: 'julia@intactseguros.com.br', role: 'Corretor Assistente', last: 'Convidada', st: 'Convidado', stc: 'amber', initials: 'JC', grad: ['#D97706', '#B45309'] },
]

export default function ConfigUsuarios() {
  return (
    <div className="app">
      <Sidebar />
      <div className="content">
        <Topbar crumbs={['Configurações', 'Usuários & Permissões']} actions={
          <button className="btn btn--accent btn--sm">
            <Icon name="plus" size={14} /> Convidar usuário
          </button>
        } />

        <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
          <ConfigNav />

          <div style={{ flex: 1, overflowY: 'auto', padding: '32px 40px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {/* Role cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '14px' }}>
              {[
                { l: 'Corretor Master', v: 1, desc: 'Acesso total da corretora', c: 'var(--stg-navy-800)' },
                { l: 'Corretor Assistente', v: 3, desc: 'Acesso ao próprio portfólio', c: 'var(--stg-blue-500)' },
                { l: 'Backoffice STG', v: 0, desc: 'Apenas leitura (STG)', c: 'var(--emerald-600)' },
                { l: 'Admin STG', v: 0, desc: 'Gestão do portal (STG)', c: 'var(--amber-600)' },
              ].map((r, i) => (
                <div key={i} className="card" style={{ padding: '16px 18px' }}>
                  <div style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '8px' }}>{r.l}</div>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: '36px', fontWeight: 700, color: r.c, letterSpacing: '-0.02em', lineHeight: 1 }}>{r.v}</div>
                  <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '4px' }}>{r.desc}</div>
                </div>
              ))}
            </div>

            {/* Users table */}
            <div style={{ flex: 1, background: '#fff', border: '1px solid var(--border)', borderRadius: '14px', overflow: 'hidden' }}>
              <table className="table">
                <thead>
                  <tr>
                    <th>Usuário</th>
                    <th style={{ width: '160px' }}>Papel</th>
                    <th style={{ width: '150px' }}>Último acesso</th>
                    <th style={{ width: '120px' }}>Status</th>
                    <th style={{ width: '80px' }}></th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u, i) => (
                    <tr key={i}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          <div style={{
                            width: '38px', height: '38px', borderRadius: '10px', flexShrink: 0,
                            background: `linear-gradient(135deg, ${u.grad[0]}, ${u.grad[1]})`,
                            display: 'grid', placeItems: 'center',
                            fontSize: '13px', fontWeight: 700, color: '#fff',
                          }}>
                            {u.initials}
                          </div>
                          <div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <span style={{ fontSize: '14px', fontWeight: 600 }}>{u.name}</span>
                              {u.isMe && (
                                <span style={{ padding: '2px 8px', background: 'var(--stg-navy-50)', color: 'var(--stg-navy-800)', borderRadius: '100px', fontSize: '10.5px', fontWeight: 700 }}>Você</span>
                              )}
                            </div>
                            <div style={{ fontSize: '12.5px', color: 'var(--text-muted)', marginTop: '1px' }}>{u.email}</div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className="badge badge--navy" style={{ fontSize: '11.5px' }}>{u.role}</span>
                      </td>
                      <td style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>{u.last}</td>
                      <td>
                        <span className={`badge badge--${u.stc}`}>
                          <span className="badge__dot" />{u.st}
                        </span>
                      </td>
                      <td>
                        <button className="topbar__icon-btn" title="Opções">
                          <Icon name="more" size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
