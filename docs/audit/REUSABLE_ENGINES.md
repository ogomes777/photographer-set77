# REUSABLE_ENGINES — motores próprios do PHOTOGRAPHER SET

Todos os motores abaixo foram escritos neste repositório: não há código transplantado. Onde um padrão veio de uma repo SET77 (somente leitura), a origem é citada com o commit.

## Cliente
| Motor | Arquivo | Contrato | Testes | Origem do padrão |
|---|---|---|---|---|
| Curvas e matemática de motion | `src/shared/motion/motion.ts` | `clamp`, `lerp`, `range`, cubic/quint, `bezier(x1,y1,x2,y2)` (solver CSS), `glide`, `damp`, `arcPose`, `sceneProgress`, `lensMask`, `coverRadius` | `tests/unit/motion.test.ts` (paridade com o starter, bezier, determinismo reverso, coverRadius) | `starter/engines/motion.mjs` (kit), portado para TS |
| Relógio único | `src/shared/motion/clock.ts` | `MotionClock.add(tick)` / `wake()` / `pause()`; dt limitado a 64 ms; para quando oculto ou ocioso; `SceneAdapter` update/resize/dispose | coberto pelo E2E de reduced motion | padrão "settle-only rAF" de set77-solar-engine `film-director.ts` @ bb634de, com dispose acrescentado |
| Scrub de vídeo | `src/shared/media/video-scrub.ts` | seeks serializados, o último alvo vence; duração NaN tratada | `tests/unit/motion.test.ts` | `starter/engines/video-scrub.mjs` (kit) |
| Timeline óptica | `src/features/story/optics/timeline.ts` | `opticalState(p)`: função pura, contínua e reversível | `tests/unit/timeline.test.ts` (extremos, continuidade por refinamento, ida = volta, NaN) | original |
| Modelo de lente | `src/features/story/optics/lensModel.ts` | 7 elementos (raio, z, espessura, sags parabólicos), lathe, cano, anel serrilhado, íris de 9 lâminas, gravação polar | visual (evidências phase1) | original |
| Cena da lente | `src/features/story/optics/LensScene.ts` | `setState`, `tick`, `render`, `resize`, `projectAperture`, `projectGroup`, `dispose` + `webglAvailable()` | E2E + capturas | original |
| Bokeh procedural | `src/features/story/optics/bokehPlate.ts` | `paintBokeh(canvas, seed)` | visual | original |
| Visor local | `src/features/events/Viewfinder.tsx` | ciclo de vida da câmera sem análise | E2E (track live → null, zero uploads) | contrato `docs/04` |
| Cliente de API | `src/shared/api/client.ts` | JSON same-origin, erros tipados, BRL, chave de idempotência | E2E | original |

## Servidor
| Motor | Arquivo | Contrato | Testes |
|---|---|---|---|
| Transação por papel | `server/db/pool.ts` | `db.tx(role, userId, fn, extra)`: BEGIN → `SET LOCAL ROLE` → `set_config('ps.user_id')` → COMMIT/ROLLBACK | `tests/server/rls.test.ts` |
| Tokens e códigos | `server/crypto.ts` | `keyedHash` (HMAC por finalidade), `signToken`/`verifyToken` (audiência + expiração), `redeemCode` (130 bits, Crockford), `normalizeRedeemCode` | `tests/server/policy.test.ts` |
| Política comercial | `server/commerce/policy.ts` | `quote`, `matchesPayment` (exige soma dos itens = total), `nextOrderState` | `tests/server/policy.test.ts` |
| Provedor de pagamento | `server/payments/provider.ts` + `dev.ts` + `mercadopago.ts` | `createCheckout`, `verifyWebhook`, `fetchPayment`, `toCents` | policy + flow |
| Reconciliação | `server/payments/webhooks.ts` | `reconcile(db, provider, payment)`: recibo idempotente `(payment_id:status)`, transição atômica, entitlements, estorno revoga | `tests/server/flow.test.ts` |
| Mídia | `server/media/process.ts` | `processUpload`: formato real via decode, prévia ≤1600 px com marca d'água, entrega sem EXIF/GPS/serial, master intocado | flow (EXIF provado no master e ausente na entrega) |
| Storage privado | `server/storage.ts` | chaves `<bucket>/<uuid>.<ext>`, sem path traversal, arquivos 0600 | flow |
| Rate limit | `server/http.ts` `rateLimit()` | janela fixa no Postgres, chave HMAC (sem IP/e-mail em claro) | auth |

## Reaproveitamento recomendado de repos SET77 (ainda não portado)
| Padrão | Repo @ commit | Quando | Condição |
|---|---|---|---|
| i18n boot sem flash | gojet-set77 `src/i18n/{index,boot}.ts` @ 7d0a234 | Fase 2 (EN) | reescrever; repo sem LICENSE, mesma organização |
| Vídeo all-keyframe para scrub | gojet-set77 `useFirstRide` @ 7d0a234 | Quando houver footage A–C | encode próprio; testar seeks |
| Tiers de qualidade por aparelho | belle-alencar-set77-cinema `src/core/tier.ts` @ aef55aa | Fase 4, após medir | — |
| Focus trap de modal | belle-alencar-set77-cinema `src/core/a11y.ts` @ aef55aa | Lightbox do portfólio | — |
| API de contato com webhook assinado | 777-labs-aviation `src/app/api/inquiries/route.ts` @ e1dad56 | Integração de notificação de orçamento | precisa de destino autorizado |

**Proibidos:**
- Araras `passage-gallery.js` com o fluxo de selfie.
- imobiliario (derivado de terceiro).
- gojet DepthGallery/BoxCarousel (licença "Originkit" não verificada).
