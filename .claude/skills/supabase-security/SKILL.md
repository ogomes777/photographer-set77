---
name: supabase-security
description: Projetar migrations e RLS/storage com deny-by-default. Use quando a tarefa envolver este domínio.
---
# Projetar migrations e RLS/storage com deny-by-default
Leia CLAUDE.md e os arquivos: docs/05-DATA-API.md; docs/11-SOURCES.md.
## Workflow
Ler changelog, conferir grants e RLS em tabelas expostas; role server-only; schema privado, migrations via CLI, staging e advisors; testar acesso cruzado.
## Critério de aceitação
Migrations reproduzíveis e testes reais; nenhum secret no cliente.
## Saída
Arquivos, fontes, comandos/resultados, decisões e blockers; atualizar LOGBOOK. Só marcar concluído com evidência. Respeite limites de privacidade, direitos e permissões do projeto.
