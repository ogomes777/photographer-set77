# Modelo de dados e contratos de API (projeto, não migration aplicada)
Tabelas: profiles (user_id, display_name), staff_roles (user_id, role), events (id, slug, name, dates, visibility), capture_sessions (id,event_id, token_hash, expires_at, redeemed_by, revoked_at), photos (id,event_id, private_path, preview_path, state, sha256, taken_at), session_photos (session_id,photo_id,reviewed_by,reviewed_at), grants (user_id,photo_id,revoked_at), products/prices (event_id, kind, cents, active), orders (id,user_id,currency,total_cents,state,external_reference), order_items (order_id,photo_id,price_snapshot_cents), payments (provider_id,status,amount,currency,order_id), webhook_receipts (event_key,received_at,result), entitlements (user_id,photo_id,order_id,revoked_at), audit_events, privacy_requests. UUID PK/FK; uniques para token_hash, provider_id, event_key, order_items e grants. Composite FK ou transação validada para impedir associação cruzada de eventos. Sem biometric tables.

## RLS e buckets
Todas as tabelas expostas com RLS; explicit grants de SQL só para operações requeridas. Preferir tabelas internas em schema não exposto. Cliente só lê o próprio perfil, concessões e pedidos; publicação e associação apenas staff autorizado. Não usar `user_metadata` como role. Originais e previews separados em buckets privados, sem políticas de listagem global. Server role só em ambiente server, validar caller e grant antes de assinar objeto; evitar SECURITY DEFINER salvo necessidade auditada. Storage path não é autorização. Retorno de foto não inclui private_path ou token_hash; projeções seguras/DTO. Revalidação de sessão e grant a cada download, TTL curto. Revogação bloqueia novas URLs, URLs já emitidas só expiram (avaliar proxy se revogação instantânea for exigida).

## API v1 proposta
- GET /api/events (só metadados públicos).
- POST /api/redeem {token} (auth verificada, transação lock token, hash, TTL, estado; gerar grants somente para fotos aprovadas; respostas genéricas).
- GET /api/my/photos?cursor= (auth/grant/publicação, pagination, DTO preview com URL curta).
- POST /api/cart/quote {photoIds,packageId?} (dedupe, grants, price server-side, centavos BRL).
- POST /api/orders {photoIds,packageId?,idempotencyKey} (recalcular, snapshot, checkout URL do provider; idempotência por usuário).
- POST /api/webhooks/mercadopago (validar assinatura oficial, persistir receipt idempotente, consultar provider via servidor, validar external_reference, amount, currency, status, transição atômica; não confiar em redirect).
- GET /api/orders/:id (dono only).
- POST /api/downloads {photoId} (entitlement + status válido + grant, TTL curto, no-store; auditoria).
- POST /api/admin/events|sessions|uploads|publish|grants/revoke (staff, validar papel e evento, logs sem dados desnecessários).
- POST /api/privacy/requests (auth ou canal verificável, triagem e prazos).

## Estados e consistência
foto: uploaded→reviewed→published→withdrawn; sessão: issued→redeemed|expired|revoked; order: pending→paid|failed|cancelled→refunded; entitlements criados atomicamente ao confirmar paid; refund/chargeback suspende acesso conforme contrato. Nunca acreditar no preço enviado pelo navegador. Replays não duplicam grants nem itens. Validação de mime real, tamanho, EXIF strip (GPS e device serial) nas derivações, limitar upload, arquivo não executável, checksums, retries. Testar concorrência de resgate e webhook em staging com duas contas. Consulte docs atuais do Supabase e provider antes de gerar migration com CLI e aplicar somente em ambiente autorizado.
