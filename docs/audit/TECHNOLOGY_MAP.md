# TECHNOLOGY_MAP — o que as referências usam e o que o PHOTOGRAPHER SET usa

Fontes: `DEVTOOLS_AUDIT.md`, com dados observados em 2026-12-14 (DevTools/CDP), e a auditoria das 8 repos SET77, feita somente leitura (commits na §3).
Convenção:
- **observado** = existe evidência (global, URL, header, string ou shader);
- **hipótese** = inferência sem prova direta.

## 1. Referências públicas (observado)
| Ref | Site | Framework / build | 3D / WebGL | Motion / scroll | Mídia | Hospedagem |
|---|---|---|---|---|---|---|
| REF-008 | kinoria.studio | módulos ES próprios (Vite = hipótese) | three r185 (`__THREE__`); KTX2/Basis; 2 GLB (5.95 MB + 1.42 MB); ~109 shaders custom | rolagem virtual (overflow hidden, wheel/touch → timeline); cursor em canvas próprio | 290 WebP pré-renderizados (`/assets/hero/bake`, `/gesture`), 41 MP3 | Cloudflare |
| REF-009 | lab.chakibmzn.com/35mm | Astro 6.0.4 (meta generator) | three r168; 3 GLB sem Draco; Sobel + hélice no vertex | GSAP 3.11.0 + ScrollTrigger (`scrub:true`); Lenis 1.1.13 em `#scroll-container` | Inter TTF 456 KB; lil-gui em produção | Cloudflare |
| REF-010 | vvisual.biz | Astro; Taxi.js (transição de página AJAX) | WebGL2 próprio sem three (OGL = hipótese não confirmada); planos sincronizados ao DOM | GSAP 3.12.7 (`expo.out`); Lenis em div | Sanity CDN com srcset/sizes/lazy | Vercel |
| REF-011 | af1.analogueshop.com | Framer (React + Framer Motion) | Spline viewer 1.9.96 carregado, sem contexto WebGL criado na sessão | scroll nativo + 14 sticky | 2 MP4 (1000², 1920×1080), ~120 AVIF | Framer; Shopify Buy Button |
| REF-025 | gallery-portfolio.tiiny.co | vanilla; three r160 não minificado | cilindros concêntricos, MeshBasic + fog, Raycaster | wheel → ângulo da câmera com snap; respeita reduced-motion | fotos Unsplash (demo gerada por prompt) | Tiiny Host |

Achados transversais:
1. **Nenhum site usa scroll nativo e WebGL ao mesmo tempo.** Os quatro sites 3D sequestram a rolagem: virtual (Kinoria), Lenis em container (35mm, vvisual) ou wheel → câmera (IN FRAME). Nossa decisão é o contrário: scroll nativo + sticky + progresso normalizado. Motivos: teclado, leitores de tela, âncoras e voltar/avançar funcionam sem código extra (`CLAUDE.md`: "navegação livre").
2. **Peso:**
   - O único site que mantém o desktop abaixo de 1 MB é o vvisual (940 KB), e é 2D (WebGL só para imagens).
   - O efeito "cinema" do Kinoria custa ~22 MB, com frames assados e áudio.
   - O 35mm prova que um wireframe 3D convincente cabe em ~2 MB.
3. **Nenhum site tem CSP.** Dois embarcam ferramentas de debug ou trackers em produção (lil-gui; Hotjar e Meta Pixel). Não copiar essas práticas.

## 2. Stack do PHOTOGRAPHER SET (decisões, versões fixadas no lockfile)
| Camada | Escolha | Por quê | Alternativa considerada |
|---|---|---|---|
| UI | React 19.3 + TypeScript 6.0 + Vite 8 (rolldown) + Tailwind v4 | Exigido em `docs/03`. TS 6.0 porque typescript-eslint 8.76 não aceita TS 7. | — |
| Rotas | react-router-dom 7 com `viewTransition` | URLs reais, voltar/avançar e View Transitions API onde houver | Taxi.js (vvisual): descartado, duplicaria o roteador |
| 3D | three r187, chunk lazy (143 KB gzip) | Lente procedural, sem GLB de terceiros | Spline (af1): runtime pesado e dependência de serviço |
| Scroll | nativo + `position: sticky` + `MotionClock` (1 rAF) | Teclado, leitor de tela, âncoras e reduced-motion nativos | Lenis/GSAP ScrollTrigger: desnecessários para progresso normalizado; GSAP evitado por licença e peso |
| Easing | `bezier()` próprio, `glide = (.25,.75,.2,1)` + curvas cúbicas | Perfis medidos nas gravações (`FRAME_BY_FRAME_ANALYSIS.md` §3) | — |
| Fontes | Inter Variable + Instrument Serif via fontsource (OFL) | Licença aberta verificável, self-hosted | Neue Montreal, Graphik e ITC Garamond: comerciais, fora |
| API | Hono 5 + @hono/node-server 2, Node 22 `--experimental-strip-types` | Leve; roda em Node, em Vercel Functions ou em edge | Supabase Edge Functions: possível depois |
| Banco | PostgreSQL 16 local (dev/test) com RLS forçado; portável para Supabase Postgres | `docs/03` sugere Supabase, sujeito a custo; nada foi aplicado em nuvem | — |
| Auth | OTP próprio (hash HMAC) + WebAuthn via @simplewebauthn 14 | Identidade por conta e passkey, nunca por rosto (`CLAUDE.md`) | Supabase Auth: possível na migração; contrato igual |
| Pagamento | Interface `PaymentProvider`: simulador dev (não-produção) + adaptador Mercado Pago (não ativado) | `docs/06`. Credenciais e autorização ausentes. | — |
| Mídia | sharp 0.35 (libvips 8.18): prévia com marca d'água, entrega sem EXIF | Derivações no servidor; master intocado e privado | — |
| Testes | Vitest 5 (unit + server com Postgres real), Playwright 1.63 + axe-core | `docs/09` | — |

## 3. Repos SET77 inspecionadas (somente leitura)
| Repo | Branch @ commit | Reaproveitável | Restrição |
|---|---|---|---|
| ogomes777/777-labs-aviation | main @ e1dad56 | padrão diretor/store de cena; `src/app/api/inquiries/route.ts` (rate limit, honeypot, webhook assinado) | sem LICENSE; usar o padrão, reescrito |
| ogomes777/gojet-set77 | claude/keen-brahmagupta-br6vsn @ 7d0a234 | i18n/boot (`src/i18n`); `useFirstRide` (vídeo all-keyframe para scrub); tokens HMAC (`src/game/server.ts`) | DepthGallery/BoxCarousel vêm de "Originkit", licença não verificada: **não usar** |
| ogomes777/set77-solar-engine | claude/gracious-brahmagupta-lylah0 @ bb634de | `film-director.ts` (rAF só enquanto assenta, hold em reduced-motion) | sem `destroy()`; acrescentamos dispose no nosso `MotionClock` |
| ogomes777/set77-terrenos | claude/gracious-knuth-1jdnry @ 723f158 | store de seleção + resumo | — |
| ogomes777/leading-araras-pro-mundo | main @ bd48e77 | túnel `passage-gallery.js` como ideia | **contém fluxo de comparação de selfie** (~l.513): proibido, não portar; MP3 sem licença |
| ogomes777/belle-alencar-set77-cinema | claude/bold-dijkstra-jyzqak @ aef55aa | tiers de qualidade (`src/core/tier.ts`), poster fallback, focus trap (`src/core/a11y.ts`) | checkout desativado até autorização |
| ogomes777/777-labs-imobiliario (privada) | main @ bae581f | — | **derivada de site de terceiro** (README e FONTES-DOS-ATIVOS.md:28) e faz proxy de GLBs de terceiros: **não usar** |
| ogomes777/nutristock-set77-landing (privada) | main @ d349c84 | estudo apenas | — |

A baseline SimFly v28 (`simfly/v28-approved-baseline` @ 340bb7d) existe, mas não foi inspecionada: a API devolveu 403 e o clone raso não a inclui. Registrado como bloqueio.

Nenhuma repo tem auth, pagamento ou storage. O backend do PHOTOGRAPHER SET é escrito do zero. A única coisa portada foi a política pura `starter/engines/commerce.mjs` do kit, com testes.
