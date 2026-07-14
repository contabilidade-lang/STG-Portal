# Arquitetura Mapeada

## Stack
- React 18 + TypeScript strict
- Vite 6
- Tailwind CSS (@tailwindcss/vite)
- React Router DOM (nested routes)
- @tanstack/react-query (QueryClient com staleTime 5min)
- Zustand (com persist middleware)
- Zod + react-hook-form
- Recharts (para gráficos da Fase 3)
- jsPDF (para PDFs placeholder)
- idb-keyval (para blobs de documentos)
- PM2 (servidor local, app 'stg-portal')

## Estrutura de pastas
/src
  /components
    /auth          → RequireRole, RequirePermission, IfCan, IfRole
    /chat          → ChatPanel, ThreadPanel, ActionButtons
    /documentos    → DocumentosPanel, DocumentoPreviewModal, SolicitarDocsModal
    /error         → ErrorBoundary
    /feedback      → Toast, Toaster, Spinner, TableLoading, EmptyState
    /layout        → Sidebar, Topbar, Breadcrumbs, DetailLayout, GlobalSearch
  /contexts        → AuthContext
  /hooks
    /queries       → useApolices, useSinistros, useSegurados, etc. (React Query)
    /            → useToast, useKeyboardShortcut, useGlobalSearch, useAuditLog
  /mocks           → *.mock.ts (SEMPRE consumidos via service)
  /pages
    /admin         → usuarios, produtos, regras, auditoria, outbox, eventos-catalogo
    /apolices      → Apolices (lista), detalhe/ (7 abas)
    /cotacoes      → Cotacoes, NovaCotacao (wizard), Proposta
    /dashboard     → Dashboard
    /endossos      → Endossos, EndossoDetalhe
    /error         → NotFound, Forbidden
    /financeiro    → Comissoes, Boletos
    /gestao        → SubscricaoFila, SubscricaoDetalhe, SinistrosFila, Corretoras, Relatorios
    /notificacoes  → NotificacoesPage
    /perfil        → PreferenciasNotificacao
    /segurados     → SeguradosList, SeguradoNovo, detalhe/ (5 abas)
    /sinistros     → Sinistros, SinistroDetalhe
    /conversas     → CentralConversas
  /services
    /events        → eventBus, eventCatalog, recipientResolver, handlers/, templates/
    /*.service.ts  → apolices, sinistros, segurados, cotacoes, corretoras, usuarios, produtos, comissoes, parcelas, documentos, chat
  /stores          → auth, filters, wizard, notifications, outbox, preferences, chat, documentos, eventLog, regras, auditoria
  /types           → *.ts (User, Apolice, Sinistro, Documento, Mensagem, Event, etc.)
  /utils           → mockPdf, formatBRL, dateHelpers
  main.tsx         → registerAllEventHandlers() antes de renderizar App
  App.tsx          → rotas, providers

## Convenções críticas (NÃO ESQUECER)
1. TypeScript strict — zero `any` em código novo.
2. Toda entidade tem interface em /src/types/.
3. Componentes NUNCA importam /src/mocks/ diretamente — sempre via service ou hook.
4. Toda rota protegida usa <RequireRole> ou <RequirePermission>.
5. Toda ação de escrita emite evento via eventBus.emit() (Fase 5+).
6. Abas de detalhe usam React Router nested routes com <Outlet />, NUNCA state local.
7. IDs seguem padrão: AP-2025-XXXX (apolice), SN-XXXX (sinistro), COT-XXXX (cotação), SEG-XXX (segurado), USR-XXX (usuário), COR-XXX (corretora).
8. Tokens CSS: --stg-navy, --stg-sage, --stg-terra, --stg-amber (definidos em /src/index.css).
9. Feedback de ação: spinner no botão + toast + notificação + invalidateQueries.
10. Commits granulares por seção com prefixo: feat(fase-N/secao): / refactor(fase-N/secao):

## Permissions completas
CORRETOR: cotacao.criar, apolice.visualizar_proprias, endosso.solicitar, sinistro.criar, segurado.gerenciar_proprios, comissao.visualizar_propria

BACKOFFICE: cotacao.*, apolice.visualizar_todas, apolice.emitir, endosso.*, sinistro.*, segurado.gerenciar_todos, comissao.visualizar_todas, corretora.visualizar, relatorio.operacional, subscricao.ver_fila

ADMIN: TUDO + usuario.gerenciar, produto.gerenciar, regra.configurar, auditoria.ver, corretora.gerenciar

## Design system (não redecidir)
- Fundo página: --bg-page (#F5F7FA)
- Fundo card: --bg-surface (#FFFFFF)
- Primary: --stg-navy
- Sucesso: --stg-sage
- Perigo: --stg-terra
- Alerta: --stg-amber
- Sombras: --shadow-sm, --shadow-md, --shadow-lg (já definidas)
- Layout desktop-first, sem responsividade mobile nesta etapa.
