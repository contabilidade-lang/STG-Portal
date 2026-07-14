# Changelog do Projeto

## Fase 6 — Documentos + Chat
- Adicionado idb-keyval para blobs
- Adicionados EventTypes: documento.*, mensagem.*, thread.*, conversa.sla_estourado
- Novos templates de e-mail: documento-solicitado, documento-anexado, documento-recusado, mensagem-mencao, digest
- 5 conversas mockadas + 20+ documentos distribuídos
- Central de Conversas em /conversas
- ChatPanel e DocumentosPanel reutilizáveis em 5 entidades

## Fase 5 — Motor de Eventos
- EventBus singleton
- 25+ EventTypes catalogados
- Outbox persistente com preview HTML em iframe
- Preferências por usuário funcionais
- Auditoria automática via handler

## Fase 4 — Polish
- Ctrl+K global search
- Central de notificações
- Toast + Toaster
- Auto-save wizard
- ErrorBoundary + 404 + 403

## Fase 3 — Perfis
- Sidebar por role
- Filas de trabalho backoffice
- Área admin completa
- Switch de perfil dev

## Fase 2 — Profundidade
- DetailLayout com abas via React Router
- CRM de Segurados
- Breadcrumbs

## Fase 1 — Fundação
- Types, mocks, services, React Query, Zustand, Auth com roles

## Fase 9 — Relatórios e BI (concluída) ← MARCO FINAL
- `src/types/Relatorio.ts`: 10 interfaces + ExportRequest + AgendamentoRelatorio
- `src/types/Event.ts`: +2 tipos (relatorio.exportado, relatorio.agendado)
- `src/services/relatorios.service.ts`: 9 métodos de agregação + seed sintético 24 meses
- 5 componentes reutilizáveis em `src/components/relatorios/`
- 11 páginas em `src/pages/relatorios/` (Hub + 4 corretor + 5 gestão + 2 admin)
- `src/stores/agendamentos.store.ts` + `src/pages/admin/Agendamentos.tsx`
- +13 rotas no App.tsx, Sidebar atualizada, DashboardCorretor com 3 links
- Exportação CSV/PDF mock + auditoria via eventBus
- Agendamento visual com persistência Zustand
- npm run build: 860 módulos, 0 erros ✅
