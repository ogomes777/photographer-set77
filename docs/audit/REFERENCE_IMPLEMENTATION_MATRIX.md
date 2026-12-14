# REFERENCE_IMPLEMENTATION_MATRIX — 28 referências → mecanismo → implementação

**Legenda de status:**
- ✅ implementado (mecanismo próprio, em produção no protótipo);
- 🟡 parcial / estrutura pronta, aguardando mídia própria;
- ⏸ planejado;
- ✖ descartado (com motivo).

**Regra:** usamos o mecanismo e nunca branding, copy, modelo, fonte ou imagem da referência.

| Ref | Nome | Mecanismo extraído | Capítulo | Implementação | Status |
|---|---|---|---|---|---|
| REF-001 | Tidewell | leque → dispersão → arco; janela → sangria (cubicIn); manifesto escuro | 02/03/04/08 | arco do arquivo (`arcPose`), fade final do canvas, manifesto do cap. 08 | ✅ |
| REF-002 | Mainframe | scrub serializado + microcopy | 01 | `video-scrub.ts` pronto; footage A–C ausente | 🟡 |
| REF-003 | Busto vermelho | contraste clássico/digital, varredura | 02/07 | linha de scan do visor (decorativa) | ✅ |
| REF-004 | Aperture Row | anel radial em passos (cubicInOut), íris, feedback de compra | 02/04/07 | íris de 9 lâminas em `opticalState`; feedback de pedido (`/pedido/:id`) | ✅ |
| REF-005 | Blip | objeto como interface, serviços | 06/08 | cards de serviços do cap. 08 | ✅ |
| REF-006 | Kron | retrato autoral, flash, impressões | 01/05/06 | estrutura do cap. 06; retrato H ausente | 🟡 |
| REF-007 | Aster | composição tipográfica, cards editoriais | 04/05 | página de projeto editorial | ✅ |
| REF-008 | Kinoria | visor como ritual; abertura que vira tela; bokeh | 04/07 | visor local (sem análise); portal por clip-path; bokeh procedural | ✅ — ✖ rolagem virtual (navegação livre) |
| REF-009 | 35mm | anatomia/explodida; hélice de película; negativo→positivo | 02/03 | vista explodida própria com callouts; hélice e negativo reservados para fotos próprias | ✅ / ⏸ — ✖ estética wireframe Sobel (assinatura do autor) |
| REF-010 | Visualbusiness | mosaico assimétrico, respiro, transição de página | 04/05 | View Transitions no lugar de Taxi/WebGL | ✅ — ✖ planos DOM→WebGL |
| REF-011 | Analogue aF-1 | narrativa comercial longa, sticky, CTA fixo | 08 | cap. 08 + formulário de orçamento com consentimento | ✅ |
| REF-012 | VISUALS | LCD → arquivo → "escolha uma cópia" (expoOut) | 01/04/08 | `--ease-out-expo` em UI; arco do arquivo | ✅ |
| REF-013 | Snapa | benefícios, prova, conversão | 08 | serviços; **sem prova social inventada** | 🟡 (aguarda depoimentos reais autorizados) |
| REF-014 | Lucid One | dolly até a íris (cubicInOut), feixe âmbar, sensor | 02 | aproximação .10–.24, feixe aditivo, luz âmbar no eixo | ✅ |
| REF-015 | OPTIVRA | domo → explodida + feixe → dolly → foto dentro da lente → sangria | 02/03 | arco inteiro BP-01 (timeline .10–.94) | ✅ (foto E ausente → placa procedural rotulada) |
| REF-016 | Michonmotion | números focais grandes, íris, luz atravessando (cubicOut) | 02 | callouts com dados ópticos do **nosso** modelo (f=35 mm, 1:1.4) | ✅ |
| REF-017 | Simple Scroll | montagem reversível | 02 | retorno .60–.74, testado ida = volta | ✅ |
| REF-018 | Fotografia Autoral | mesa de projetos → FLIP → retorno ao mesmo ponto | 04/05 | `viewTransition` + rota real (voltar preserva) | ✅ |
| REF-019 | Lumora Blue | óptica/catálogo/prova | 02/03 | coberto por BP-01 | ✅ |
| REF-020 | Lumora Amber | variação de luz âmbar/bronze | 02/05 | token `amber #FFB46B` no feixe | ✅ |
| REF-021 | Lumora Blue II | duplicata visual de 019 | — | consolidado em 019 | — |
| REF-022 | Grain Theory | película, papel, grão | 04/05 | `.grain` global sutil | ✅ |
| REF-023 | Canon Concept | produto + máscaras | 02/05 | máscaras de texto (`mask-line`) | ✅ |
| REF-024 | Sayooj | mão + câmera, preto/amarelo, mosaico | 01/06 | aguarda footage A/C | 🟡 |
| REF-025 | IN FRAME | exposição curva, aproximar foto | 04 | arco DOM (acessível) em vez de cilindro WebGL | ✅ |
| REF-026 | Shot on Film | a impressão revela o hero (linear) | 03/05 | placa do cap. 03 após o portal | 🟡 (foto E) |
| REF-027 | Wedding Strip | película como linha do tempo | 05 | ⏸ com fotos próprias de projeto | ⏸ |
| REF-028 | Capture/Moments | câmera, miniaturas, temas | 04/07 | galeria privada `/minhas-fotos` | ✅ |

## Área privada (sem referência visual; contratos do kit)
| Requisito (`docs/04`, `05`, `06`) | Implementação | Prova |
|---|---|---|
| QR individual ≥128 bits, hash no servidor | `redeemCode()` 130 bits; `keyedHash('redeem')`; QR com o código no fragmento `#c=` | `flow.test.ts` (código não armazenado, não auditado); E2E (código nunca em URL de requisição) |
| Resgate atômico, uma conta vence | `UPDATE … WHERE state='issued' … RETURNING` sob RLS com hash da transação | `flow.test.ts` (10 tentativas concorrentes, 1 vencedor) |
| Login por conta / OTP / passkey | OTP HMAC (5 tentativas, TTL 10 min), WebAuthn com UV obrigatório | `auth.test.ts`; E2E com autenticador virtual |
| Isolamento A/B, anônimo nega | RLS forçado + papéis por contexto | `rls.test.ts`, `flow.test.ts` |
| Preço no servidor | quote no servidor; política RLS de `order_items` exige o preço ativo | `rls.test.ts` (preço adulterado negado) |
| Webhook assinado, idempotente, consulta ao provedor | `verifyWebhook` → `fetchPayment` → `reconcile` | `flow.test.ts` (spoof 401, replay duplicado, valor divergente, pedido desconhecido) |
| Download protegido | link de 120 s ligado à conta + RLS revalida a cada GET | `flow.test.ts` (B e anônimo negados; estorno corta na hora) |
| Sem reconhecimento facial | nenhuma tabela ou coluna biométrica; visor sem análise | `rls.test.ts` (varredura do schema); E2E (zero uploads) |
