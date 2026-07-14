# Convenções Obrigatórias (releia SEMPRE)

## Antes de qualquer implementação
1. Leia phases.md para saber o estado atual.
2. Leia architecture.md para saber onde as coisas vivem.
3. NUNCA varra /src com find/grep/ls -R para "entender o projeto" — está tudo mapeado aqui.
4. Se precisar ler código, leia APENAS o arquivo específico da tarefa (ex: /src/pages/apolices/detalhe/ApoliceLayout.tsx), nunca a árvore inteira.

## Ao trabalhar
- Reutilize componentes já criados (DetailLayout, DocumentosPanel, ChatPanel, EmptyState, Spinner, IfCan, etc.).
- Não recrie types que já existem em /src/types/.
- Não crie novos serviços se um existente pode receber um método a mais.
- Emita eventos via eventBus.emit() em toda ação de escrita.

## Ao concluir
- Atualize phases.md marcando a fase como concluída.
- Adicione entrada em changelog.md.
- Se criou novo padrão arquitetural, adicione em architecture.md.
- Faça commits granulares com prefixo feat(fase-N/secao):
- Rode npm run build para validar.
- pm2 restart stg-portal.
