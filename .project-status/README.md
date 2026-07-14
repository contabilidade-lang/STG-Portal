# Status do Projeto Portal do Corretor STG

Esta pasta é a **fonte da verdade** sobre o estado do projeto para agentes de IA.

**REGRAS PARA AGENTES:**
1. SEMPRE leia PRIMEIRO os arquivos desta pasta antes de fazer QUALQUER varredura do código-fonte.
2. NUNCA rode `grep`, `ls -R`, `find` em `/src` para "entender o projeto" — a estrutura já está mapeada em `architecture.md`.
3. Ao concluir uma fase, ATUALIZE `phases.md`, `architecture.md` e `changelog.md` conforme necessário.
4. Se algo não estiver nos arquivos de status e for realmente necessário, leia APENAS o arquivo específico — não varra pastas.

**Arquivos:**
- `phases.md` — o que já foi feito, o que falta
- `architecture.md` — mapa da estrutura do código, decisões arquiteturais, convenções
- `changelog.md` — histórico linear de mudanças por fase
- `conventions.md` — convenções obrigatórias que não podem ser esquecidas
