import React, { useEffect } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import { RequireRole } from './components/auth/RequireRole'
import { RequirePermission } from './components/auth/RequirePermission'
import { SearchProvider } from './contexts/SearchContext'
import { ToastProvider } from './components/ToastProvider'

// Pages — Auth & Dashboard
import Login from './pages/auth/Login'
import Dashboard from './pages/dashboard/Dashboard'

// Pages — Cotações
import Cotacoes from './pages/cotacoes/Cotacoes'
import NovaCotacao from './pages/cotacoes/NovaCotacao'
import Proposta from './pages/cotacoes/Proposta'

// Pages — Apólices (nested routes)
import Apolices from './pages/apolices/Apolices'
import ApoliceLayout from './pages/apolices/ApoliceLayout'
import TabVisaoGeral from './pages/apolices/tabs/TabVisaoGeral'
import TabCoberturas from './pages/apolices/tabs/TabCoberturas'
import TabParcelas from './pages/apolices/tabs/TabParcelas'
import TabEndossos from './pages/apolices/tabs/TabEndossos'
import TabSinistros from './pages/apolices/tabs/TabSinistros'
import TabDocumentos from './pages/apolices/tabs/TabDocumentos'
import TabHistorico from './pages/apolices/tabs/TabHistorico'

// Pages — Sinistros
import Sinistros from './pages/sinistros/Sinistros'
import SinistroDetalhe from './pages/sinistros/SinistroDetalhe'

// Pages — Segurados (nested routes)
import Segurados from './pages/segurados/Segurados'
import SeguradoNovo from './pages/segurados/SeguradoNovo'
import SeguradoLayout from './pages/segurados/SeguradoLayout'
import TabDados from './pages/segurados/tabs/TabDados'
import TabApolices from './pages/segurados/tabs/TabApolices'
import TabSinistrosSegurado from './pages/segurados/tabs/TabSinistros'
import TabFinanceiro from './pages/segurados/tabs/TabFinanceiro'
import TabRelacionamento from './pages/segurados/tabs/TabRelacionamento'

// Pages — Demais
import Endossos from './pages/endossos/Endossos'
import Renovacoes from './pages/renovacoes/Renovacoes'
import RenovacoesKanban from './pages/renovacoes/RenovacoesKanban'
import Simulador from './pages/simulador/Simulador'
import PropostaPublica from './pages/publico/PropostaPublica'
import Materiais from './pages/materiais/Materiais'
import Comissoes from './pages/financeiro/Comissoes'
import Boletos from './pages/financeiro/Boletos'
import Extrato from './pages/financeiro/Extrato'
import Relatorios from './pages/financeiro/Relatorios'
import ConfigPerfil from './pages/config/ConfigPerfil'
import ConfigUsuarios from './pages/config/ConfigUsuarios'
import ConfigComissionamento from './pages/config/ConfigComissionamento'

// Pages — Backoffice legado (mantidos para compat)
import FilaSubscricao from './pages/backoffice/FilaSubscricao'
import FilaAprovacaoSinistros from './pages/backoffice/FilaAprovacaoSinistros'

// Pages — Gestão (FASE 3) — RequireRole backoffice|admin
import SubscricaoFila from './pages/gestao/SubscricaoFila'
import SubscricaoDetalhe from './pages/gestao/SubscricaoDetalhe'
import SinistrosFila from './pages/gestao/SinistrosFila'
import CorretorasList from './pages/gestao/CorretorasList'
import CorretoraDetalhe from './pages/gestao/CorretoraDetalhe'
import RelatoriosOperacionais from './pages/gestao/RelatoriosOperacionais'
import PlaceholderSLA from './pages/gestao/PlaceholderSLA'
import PlaceholderAlertas from './pages/gestao/PlaceholderAlertas'
// Pages — Gestão (FASE 7)
import CentralSLA from './pages/gestao/CentralSLA'
import AlertasRisco from './pages/gestao/AlertasRisco'
import MinhasDecisoes from './pages/gestao/MinhasDecisoes'

// Pages — Admin (FASE 3) — RequireRole admin
import AdminUsuarios from './pages/admin/AdminUsuarios'
import AdminProdutos from './pages/admin/AdminProdutos'
import AdminRegras from './pages/admin/AdminRegras'
import AuditoriaList from './pages/admin/AuditoriaList'

// Pages — Perfil
import PreferenciasNotificacao from './pages/perfil/PreferenciasNotificacao'

// Pages — Errors (FASE 3 + FASE 4)
import ForbiddenPage from './pages/errors/Forbidden'
import NotFound from './pages/errors/NotFound'
import { ErrorBoundary } from './components/error/ErrorBoundary'

// Pages — Notificações (FASE 4)
import NotificacoesPage from './pages/notifications/NotificacoesPage'

// Pages — Admin (FASE 5)
import OutboxList from './pages/admin/OutboxList'
import EventosCatalogo from './pages/admin/EventosCatalogo'

// Pages — Relatórios (FASE 9)
import RelatoriosHub from './pages/relatorios/RelatoriosHub'
import MinhaProducao from './pages/relatorios/MinhaProducao'
import MinhasComissoes from './pages/relatorios/MinhasComissoes'
import MinhaCarteira from './pages/relatorios/MinhaCarteira'
import MeuFunil from './pages/relatorios/MeuFunil'
import ProducaoGlobal from './pages/relatorios/ProducaoGlobal'
import Sinistralidade from './pages/relatorios/Sinistralidade'
import RankingCorretores from './pages/relatorios/RankingCorretores'
import SlaOperacional from './pages/relatorios/SlaOperacional'
import RankingProdutos from './pages/relatorios/RankingProdutos'
import AuditoriaConsolidada from './pages/relatorios/AuditoriaConsolidada'
import PnL from './pages/relatorios/PnL'
import Agendamentos from './pages/admin/Agendamentos'

// Dev — EventBusIndicator (FASE 5)
import { EventBusIndicator } from './components/EventBusIndicator'

// Scheduler (FASE 5)
import { runScheduler } from './services/events/scheduler'

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth()
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />
}

function AppRoutes() {
  const { isAuthenticated } = useAuth()

  return (
    <Routes>
      {/* ── Auth ─────────────────────────────────────────────────── */}
      <Route
        path="/login"
        element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <Login />}
      />

      {/* ── Dashboard ────────────────────────────────────────────── */}
      <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />

      {/* ── Cotações ─────────────────────────────────────────────── */}
      <Route path="/cotacoes"       element={<ProtectedRoute><Cotacoes /></ProtectedRoute>} />
      <Route path="/cotacoes/nova"  element={<ProtectedRoute><NovaCotacao /></ProtectedRoute>} />
      <Route path="/proposta/:id"   element={<ProtectedRoute><Proposta /></ProtectedRoute>} />

      {/* ── Apólices ─────────────────────────────────────────────── */}
      <Route path="/apolices" element={<ProtectedRoute><Apolices /></ProtectedRoute>} />
      <Route path="/apolices/:id" element={<ProtectedRoute><ApoliceLayout /></ProtectedRoute>}>
        <Route index element={<Navigate to="visao-geral" replace />} />
        <Route path="visao-geral" element={<TabVisaoGeral />} />
        <Route path="coberturas"  element={<TabCoberturas />} />
        <Route path="parcelas"    element={<TabParcelas />} />
        <Route path="endossos"    element={<TabEndossos />} />
        <Route path="sinistros"   element={<TabSinistros />} />
        <Route path="documentos"  element={<TabDocumentos />} />
        <Route path="historico"   element={<TabHistorico />} />
      </Route>

      {/* ── Endossos ─────────────────────────────────────────────── */}
      <Route path="/endossos" element={<ProtectedRoute><Endossos /></ProtectedRoute>} />

      {/* ── Sinistros ────────────────────────────────────────────── */}
      <Route path="/sinistros"     element={<ProtectedRoute><Sinistros /></ProtectedRoute>} />
      <Route path="/sinistros/:id" element={<ProtectedRoute><SinistroDetalhe /></ProtectedRoute>} />

      {/* ── Segurados ────────────────────────────────────────────── */}
      <Route path="/segurados" element={<ProtectedRoute><Segurados /></ProtectedRoute>} />
      <Route path="/segurados/novo" element={<ProtectedRoute><SeguradoNovo /></ProtectedRoute>} />
      <Route path="/segurados/:id" element={<ProtectedRoute><SeguradoLayout /></ProtectedRoute>}>
        <Route index element={<Navigate to="dados" replace />} />
        <Route path="dados"          element={<TabDados />} />
        <Route path="apolices"       element={<TabApolices />} />
        <Route path="sinistros"      element={<TabSinistrosSegurado />} />
        <Route path="financeiro"     element={<TabFinanceiro />} />
        <Route path="relacionamento" element={<TabRelacionamento />} />
      </Route>

      {/* ── Renovações ───────────────────────────────────────────── */}
      <Route path="/renovacoes" element={<ProtectedRoute><RenovacoesKanban /></ProtectedRoute>} />

      {/* ── Simulador (FASE 8) ──────────────────────────────────────── */}
      <Route path="/simulador" element={<ProtectedRoute><Simulador /></ProtectedRoute>} />

      {/* ── Materiais (FASE 8) ──────────────────────────────────────── */}
      <Route path="/materiais" element={<ProtectedRoute><Materiais /></ProtectedRoute>} />

      {/* ── Rotas Públicas — sem autenticação (FASE 8) ─────────────── */}
      <Route path="/publico/proposta/:token" element={<PropostaPublica />} />

      {/* ── Financeiro ───────────────────────────────────────────── */}
      <Route path="/financeiro/comissoes"  element={<ProtectedRoute><Comissoes /></ProtectedRoute>} />
      <Route path="/financeiro/boletos"    element={<ProtectedRoute><Boletos /></ProtectedRoute>} />
      <Route path="/financeiro/extrato"    element={<ProtectedRoute><Extrato /></ProtectedRoute>} />
      <Route path="/financeiro/relatorios" element={<ProtectedRoute><Relatorios /></ProtectedRoute>} />

      {/* ── Config ───────────────────────────────────────────────── */}
      <Route path="/config/perfil"          element={<ProtectedRoute><ConfigPerfil /></ProtectedRoute>} />
      <Route path="/config/usuarios"        element={<ProtectedRoute><ConfigUsuarios /></ProtectedRoute>} />
      <Route path="/config/comissionamento" element={<ProtectedRoute><ConfigComissionamento /></ProtectedRoute>} />

      {/* ── Backoffice legado ─────────────────────────────────────── */}
      <Route path="/backoffice/subscricao" element={
        <ProtectedRoute><RequireRole roles={['backoffice','admin']}><FilaSubscricao /></RequireRole></ProtectedRoute>
      } />
      <Route path="/backoffice/sinistros" element={
        <ProtectedRoute><RequireRole roles={['backoffice','admin']}><FilaAprovacaoSinistros /></RequireRole></ProtectedRoute>
      } />

      {/* ── GESTÃO — RequireRole(['backoffice','admin']) ──────────── */}
      <Route path="/gestao/subscricao" element={
        <ProtectedRoute><RequireRole roles={['backoffice','admin']}><SubscricaoFila /></RequireRole></ProtectedRoute>
      } />
      <Route path="/gestao/subscricao/:id" element={
        <ProtectedRoute><RequireRole roles={['backoffice','admin']}><SubscricaoDetalhe /></RequireRole></ProtectedRoute>
      } />
      <Route path="/gestao/sinistros" element={
        <ProtectedRoute><RequireRole roles={['backoffice','admin']}><SinistrosFila /></RequireRole></ProtectedRoute>
      } />
      <Route path="/gestao/corretoras" element={
        <ProtectedRoute>
          <RequirePermission perm="corretora.visualizar">
            <CorretorasList />
          </RequirePermission>
        </ProtectedRoute>
      } />
      <Route path="/gestao/corretoras/:id" element={
        <ProtectedRoute>
          <RequirePermission perm="corretora.visualizar">
            <CorretoraDetalhe />
          </RequirePermission>
        </ProtectedRoute>
      } />
      <Route path="/gestao/relatorios" element={
        <ProtectedRoute>
          <RequirePermission perm="relatorio.operacional">
            <RelatoriosOperacionais />
          </RequirePermission>
        </ProtectedRoute>
      } />
      <Route path="/gestao/sla" element={
        <ProtectedRoute><RequireRole roles={['backoffice','admin']}><CentralSLA /></RequireRole></ProtectedRoute>
      } />
      <Route path="/gestao/alertas" element={
        <ProtectedRoute><RequireRole roles={['backoffice','admin']}><AlertasRisco /></RequireRole></ProtectedRoute>
      } />
      <Route path="/gestao/minhas-decisoes" element={
        <ProtectedRoute><RequireRole roles={['backoffice','admin']}><MinhasDecisoes /></RequireRole></ProtectedRoute>
      } />

      {/* ── ADMIN — RequireRole(['admin']) ────────────────────────── */}
      <Route path="/admin/usuarios" element={
        <ProtectedRoute><RequireRole roles={['admin']}><AdminUsuarios /></RequireRole></ProtectedRoute>
      } />
      <Route path="/admin/produtos" element={
        <ProtectedRoute><RequireRole roles={['admin']}><AdminProdutos /></RequireRole></ProtectedRoute>
      } />
      <Route path="/admin/regras" element={
        <ProtectedRoute><RequireRole roles={['admin']}><AdminRegras /></RequireRole></ProtectedRoute>
      } />
      <Route path="/admin/auditoria" element={
        <ProtectedRoute>
          <RequirePermission perm="auditoria.ver">
            <AuditoriaList />
          </RequirePermission>
        </ProtectedRoute>
      } />

      {/* ── Perfil ───────────────────────────────────────────────── */}
      <Route path="/perfil/notificacoes" element={
        <ProtectedRoute><PreferenciasNotificacao /></ProtectedRoute>
      } />

      {/* ── Admin FASE 5 ─────────────────────────────────────────── */}
      <Route path="/admin/outbox" element={
        <ProtectedRoute><RequireRole roles={['admin']}><OutboxList /></RequireRole></ProtectedRoute>
      } />
      <Route path="/admin/eventos-catalogo" element={
        <ProtectedRoute><RequireRole roles={['admin']}><EventosCatalogo /></RequireRole></ProtectedRoute>
      } />

      {/* ── Relatórios (FASE 9) ────────────────────────────────────── */}
      <Route path="/relatorios" element={<ProtectedRoute><RelatoriosHub /></ProtectedRoute>} />

      {/* Corretor (+ backoffice/admin) */}
      <Route path="/relatorios/minha-producao"  element={<ProtectedRoute><MinhaProducao /></ProtectedRoute>} />
      <Route path="/relatorios/minhas-comissoes" element={<ProtectedRoute><MinhasComissoes /></ProtectedRoute>} />
      <Route path="/relatorios/minha-carteira"  element={<ProtectedRoute><MinhaCarteira /></ProtectedRoute>} />
      <Route path="/relatorios/meu-funil"       element={<ProtectedRoute><MeuFunil /></ProtectedRoute>} />

      {/* Backoffice + Admin */}
      <Route path="/relatorios/producao" element={
        <ProtectedRoute><RequireRole roles={['backoffice','admin']}><ProducaoGlobal /></RequireRole></ProtectedRoute>
      } />
      <Route path="/relatorios/sinistralidade" element={
        <ProtectedRoute><RequireRole roles={['backoffice','admin']}><Sinistralidade /></RequireRole></ProtectedRoute>
      } />
      <Route path="/relatorios/ranking" element={
        <ProtectedRoute><RequireRole roles={['backoffice','admin']}><RankingCorretores /></RequireRole></ProtectedRoute>
      } />
      <Route path="/relatorios/sla" element={
        <ProtectedRoute><RequireRole roles={['backoffice','admin']}><SlaOperacional /></RequireRole></ProtectedRoute>
      } />
      <Route path="/relatorios/produtos" element={
        <ProtectedRoute><RequireRole roles={['backoffice','admin']}><RankingProdutos /></RequireRole></ProtectedRoute>
      } />

      {/* Admin exclusivo */}
      <Route path="/relatorios/auditoria" element={
        <ProtectedRoute><RequireRole roles={['admin']}><AuditoriaConsolidada /></RequireRole></ProtectedRoute>
      } />
      <Route path="/relatorios/pnl" element={
        <ProtectedRoute><RequireRole roles={['admin']}><PnL /></RequireRole></ProtectedRoute>
      } />

      {/* /gestao/relatorios → redirect para /relatorios/producao (compatibilidade) */}
      <Route path="/gestao/relatorios" element={<Navigate to="/relatorios/producao" replace />} />

      {/* Agendamentos admin */}
      <Route path="/admin/agendamentos" element={
        <ProtectedRoute><RequireRole roles={['admin']}><Agendamentos /></RequireRole></ProtectedRoute>
      } />

      {/* ── Erro 403 ─────────────────────────────────────────────── */}
      <Route path="/forbidden" element={<ProtectedRoute><ForbiddenPage /></ProtectedRoute>} />

      {/* ── Fallback ─────────────────────────────────────────────── */}
      <Route path="/" element={<Navigate to={isAuthenticated ? '/dashboard' : '/login'} replace />} />
      {/* ── Notificações (FASE 4) ───────────────────────────────────────── */}
      <Route path="/notificacoes" element={
        <ProtectedRoute><NotificacoesPage /></ProtectedRoute>
      } />

      {/* ── Catch-all 404 (FASE 4) ────────────────────────────────────────── */}
      <Route path="*" element={isAuthenticated ? <NotFound /> : <Navigate to="/login" replace />} />
    </Routes>
  )
}

export default function App() {
  useEffect(() => {
    const w = window as Window & { __hideSplash?: () => void }
    if (w.__hideSplash) w.__hideSplash()

    // Inicia scheduler de eventos temporais (uma vez por sessão)
    runScheduler()
  }, [])

  return (
    <AuthProvider>
      <SearchProvider>
        <ErrorBoundary>
          <AppRoutes />
        </ErrorBoundary>
        <ToastProvider />
        <EventBusIndicator />
      </SearchProvider>
    </AuthProvider>
  )
}
