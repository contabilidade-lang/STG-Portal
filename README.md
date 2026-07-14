# Portal do Corretor STG

> Portal demonstrativo de arquitetura para seguradoras e corretoras de seguros especializadas.
> **Este é um portal demonstrativo. Nenhuma integração externa real é executada.**

---

## Visão Geral

Sistema completo de gestão de apólices, cotações, sinistros, comissões, relatórios e BI,
desenvolvido em 9 fases como referência arquitetural para equipes de desenvolvimento.

---

## Stack Técnica

- **React 18** + TypeScript strict (zero `any`)
- **Vite 6** + Tailwind CSS v4
- **React Router DOM v7** — nested routes + URL params
- **@tanstack/react-query** — cache com staleTime 5min
- **Zustand** + persist middleware — 12+ stores
- **Recharts** — gráficos BarChart, LineChart, PieChart, ScatterChart, FunnelChart
- **jsPDF** — geração de PDFs placeholder
- **idb-keyval** — blobs de documentos no IndexedDB
- **Zod + react-hook-form** — validação de formulários
- **PM2** — servidor de desenvolvimento no sandbox

---

## Como Rodar

```bash
# 1. Instalar dependências
npm install

# 2. Desenvolvimento local
npm run dev          # Vite dev server em localhost:3000

# 3. Build de produção
npm run build        # Gera /dist

# 4. Health check (TypeScript + build)
npm run health

# 5. Sandbox (PM2 com wrangler)
pm2 start ecosystem.config.cjs
```

---

## Perfis de Teste

Na tela de login, use um dos botões de acesso rápido:

| Perfil       | Credencial (demo)       | Acesso                                     |
|--------------|-------------------------|--------------------------------------------|
| **Corretor** | corretor@stg / qualquer | Meus dados, minha produção, meu funil      |
| **Backoffice** | backoffice@stg / qualquer | Gestão, fila de subscrição, SLA, ranking  |
| **Admin**    | admin@stg / qualquer    | Tudo + admin de usuários, P&L, auditoria   |

---

## Estrutura de Pastas

Veja `/.project-status/architecture.md` para mapa completo.

```
/src
  /components     → UI reutilizável (auth, chat, documentos, layout, relatorios)
  /contexts       → AuthContext
  /hooks          → React Query hooks + utilitários
  /mocks          → Dados estáticos (consumidos via service, nunca direto)
  /pages          → Páginas por domínio (apolices, cotacoes, relatorios, admin…)
  /services       → Lógica de negócio + eventBus
  /stores         → Zustand (12+ stores persistidos)
  /types          → Interfaces TypeScript por entidade
  /utils          → format, mockPdf, dateHelpers
```

---

## Fases Implementadas

| # | Fase | Highlights |
|---|------|-----------|
| 1 | Fundação | Types, mocks, services, React Query, AuthContext, Zustand |
| 2 | Profundidade | DetailLayout, detalhe apólice 7 abas, CRM segurados 5 abas |
| 3 | Diferenciação por Perfil | Sidebar condicional, filas de subscrição/sinistros, corretoras |
| 4 | Polish Essencial | Busca global Ctrl+K, notificações in-app, toasts, auto-save |
| 5 | Motor de Eventos | EventBus, 27 EventTypes, handlers, outbox, scheduler |
| 6 | Documentos + Chat | DocumentosPanel, ChatPanel, IndexedDB, central de conversas |
| 7 | Workbench Subscritor | Score de risco, regulação, SLA, alertas anti-fraude |
| 8 | Ferramentas do Corretor | Renovações Kanban, simulador, links públicos, materiais |
| 9 | Relatórios e BI | 11 relatórios com Recharts, exportação, agendamento, P&L |

---

## Central de Relatórios (`/relatorios`)

| Relatório | Acesso | Conteúdo |
|-----------|--------|----------|
| Minha Produção | Todos | Prêmio mensal, pizza por produto, delta período |
| Minhas Comissões | Todos | Pagas/liberadas, projeção 90d, tabela detalhada |
| Minha Carteira | Todos | Apólices ativas, envelhecimento, top clientes |
| Meu Funil | Todos | Funil visual, taxa conversão mensal |
| Produção Global | Backoffice/Admin | Toda a carteira, por corretora |
| Sinistralidade | Backoffice/Admin | Por produto, evolução, top sinistros |
| Ranking Corretores | Backoffice/Admin | 🥇🥈🥉 badges, tabela ordenável |
| SLA Operacional | Backoffice/Admin | Distribuição de tempos, itens estourados |
| Ranking Produtos | Backoffice/Admin | Share, scatter sinistralidade vs prêmio |
| Auditoria Consolidada | Admin | Ações por tipo/usuário/dia |
| P&L da Corretora | Admin | Receita, custo, margem, breakdown por produto |

**Funcionalidades transversais:**
- Filtro de período sincronizado na URL (compartilhável)
- Comparador de períodos com delta ▲/▼
- Exportação XLSX/PDF/CSV com download automático
- Registro em auditoria via EventBus
- Agendamento de envio periódico (`/admin/agendamentos`)

---

## URLs Públicas

- **Proposta pública**: `/publico/proposta/:token` — sem autenticação

---

## Deployment

Portal roda como SPA estática. Build em `/dist`.
Para Cloudflare Pages: `npm run build && wrangler pages deploy dist`

---

*Portal demonstrativo — dados gerados sinteticamente. Última atualização: Fase 9 concluída.*

## Publicação no GitHub Pages

Este projeto está preparado para publicação automática no GitHub Pages.

1. Crie um repositório no GitHub e envie todo o conteúdo do projeto para a branch `main`.
2. No repositório, acesse **Settings → Pages**.
3. Em **Build and deployment → Source**, selecione **GitHub Actions**.
4. Abra a aba **Actions** e acompanhe o workflow **Publicar portal demonstrativo**.
5. Após a conclusão, o endereço público será exibido no próprio workflow e em **Settings → Pages**.

A aplicação usa `HashRouter`, por isso os endereços internos terão `#/`, evitando erros de atualização no GitHub Pages.
Cada novo envio para a branch `main` publica automaticamente a versão atualizada.
