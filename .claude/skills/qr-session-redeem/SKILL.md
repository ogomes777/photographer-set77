---
name: qr-session-redeem
description: Resgatar código individual com transação e TTL. Use quando a tarefa envolver este domínio.
---
# Resgatar código individual com transação e TTL
Leia CLAUDE.md e os arquivos: docs/04-PRIVATE-GALLERY.md; docs/05-DATA-API.md.
## Workflow
Gerar token aleatório, armazenar hash, autenticar conta, rate limit e lock transacional, vincular grant das fotos revisadas, negar replay, evitar logs.
## Critério de aceitação
Concorrência, expirado, revogado, erro genérico e recuperação assistida.
## Saída
Arquivos, fontes, comandos/resultados, decisões e blockers; atualizar LOGBOOK. Só marcar concluído com evidência. Respeite limites de privacidade, direitos e permissões do projeto.
