---
name: e2e-release-gates
description: Testar integração e verificar release. Use quando a tarefa envolver este domínio.
---
# Testar integração e verificar release
Leia CLAUDE.md e os arquivos: docs/09-QA.md; docs/08-ROADMAP.md.
## Workflow
Rodar lint/typecheck/build/unit/E2E; testar A/B e checkout; capturas mobile, a11y, licença e privacidade; reportar falhas e bloquear gate.
## Critério de aceitação
Relatório de testes com logs e status por gate.
## Saída
Arquivos, fontes, comandos/resultados, decisões e blockers; atualizar LOGBOOK. Só marcar concluído com evidência. Respeite limites de privacidade, direitos e permissões do projeto.
