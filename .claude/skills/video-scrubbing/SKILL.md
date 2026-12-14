---
name: video-scrubbing
description: Controlar vídeo por mouse ou scroll sem seek flood. Use quando a tarefa envolver este domínio.
---
# Controlar vídeo por mouse ou scroll sem seek flood
Leia CLAUDE.md e os arquivos: starter/engines/video-scrub.mjs.
## Workflow
Validar metadata e duração; clamp target; uma busca por vez; onSeeked converge para último alvo; erro/stall e cleanup; test codec e keyframes.
## Critério de aceitação
Seek serial, no autoplay indevido, fallback e teste de stress.
## Saída
Arquivos, fontes, comandos/resultados, decisões e blockers; atualizar LOGBOOK. Só marcar concluído com evidência. Respeite limites de privacidade, direitos e permissões do projeto.
