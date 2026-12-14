---
name: passkey-auth
description: Autenticação da conta com passkey nativa. Use quando a tarefa envolver este domínio.
---
# Autenticação da conta com passkey nativa
Leia CLAUDE.md e os arquivos: docs/04-PRIVATE-GALLERY.md; docs/11-SOURCES.md.
## Workflow
Usar biblioteca WebAuthn mantida e docs atuais; challenge único com TTL, validar origin/RP ID, assinatura e UV; armazenar credencial pública, não biometria; recovery OTP.
## Critério de aceitação
Testes challenge replay, dispositivo perdido, fallback e segurança.
## Saída
Arquivos, fontes, comandos/resultados, decisões e blockers; atualizar LOGBOOK. Só marcar concluído com evidência. Respeite limites de privacidade, direitos e permissões do projeto.
