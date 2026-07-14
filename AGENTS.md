# Objetivo do projeto

Este repositório contém um portal demonstrativo da STG Seguros.

O objetivo é demonstrar aos desenvolvedores:
- aparência final do portal;
- organização das telas;
- navegação;
- perfis e permissões;
- fluxos operacionais;
- funções que deverão existir no sistema definitivo.

Não é objetivo deste projeto:
- criar backend real;
- implementar autenticação real;
- integrar sistemas externos;
- utilizar dados pessoais ou empresariais reais;
- construir cálculos atuariais definitivos.

# Regras obrigatórias

1. Antes de criar uma nova página, verificar se já existe página com função semelhante.
2. Preferir consolidar funções relacionadas por abas ou seções.
3. Não criar rotas duplicadas.
4. Não criar menus paralelos ou Sidebars dentro das páginas.
5. Todas as páginas autenticadas devem utilizar o mesmo AppShell.
6. Centralizar a configuração do menu em um único arquivo.
7. Todo botão deve executar uma ação demonstrativa, navegar, abrir modal ou estar claramente marcado como “Funcionalidade prevista”.
8. Não adicionar backend, banco de dados ou autenticação real.
9. Utilizar apenas dados fictícios.
10. Não usar any, ts-ignore ou desativar regras do TypeScript para esconder erros.
11. Reutilizar componentes antes de criar componentes semelhantes.
12. Preservar responsividade e consistência visual.
13. Não alterar funções fora do escopo da tarefa.
14. Antes de programar, apresentar um plano curto dos arquivos que serão alterados.
15. Após cada alteração, executar:
    npm ci
    npm run health
16. Não concluir a tarefa se npm run health apresentar erros.
17. Informar no resultado:
    - arquivos alterados;
    - funcionalidades modificadas;
    - testes executados;
    - pendências encontradas.
18. Trabalhar sempre em branch própria e criar pull request para revisão.
19. Não fazer commit diretamente na branch main.
20. Manter as alterações pequenas e revisáveis.
