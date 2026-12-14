---
name: photo-commerce
description: Checkout Pix/cartão e entitlement pós-pagamento. Use quando a tarefa envolver este domínio.
---
# Checkout Pix/cartão e entitlement pós-pagamento
Leia CLAUDE.md e os arquivos: docs/06-COMMERCE-OPERATIONS.md; starter/engines/commerce.mjs.
## Workflow
Validar grants, preço e centavos no servidor; criar idempotent order; validar assinatura e consultar provider; checar valor/moeda/ref e status; liberar atomicamente; tratar refund.
## Critério de aceitação
Sandbox positivo e negativo; zero pagamento falso.
## Saída
Arquivos, fontes, comandos/resultados, decisões e blockers; atualizar LOGBOOK. Só marcar concluído com evidência. Respeite limites de privacidade, direitos e permissões do projeto.
