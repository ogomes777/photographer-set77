# IMPLEMENTATION_PLAN — PHOTOGRAPHER SET

Branch de trabalho: `claude/affectionate-tesla-b2eu96`. Baseline: `217f3ee` (tag `baseline-kit-v0.1`).

Os gates G0–G6 seguem `docs/08-ROADMAP.md`. A coluna "Dono" indica o contrato de agente em `.claude/agents/`. Nesta sessão os agentes de projeto não foram carregados pelo runtime, então os contratos foram seguidos sequencialmente pelo agente principal. Cada arquivo tem um único responsável.

## Estado dos gates
| Gate | Critério | Estado | Evidência |
|---|---|---|---|
| G0 | Referência, identidade e direitos | 🟡 parcial | `docs/audit/*`, ASSET_MANIFEST; identidade final, bio e preços **não aprovados** |
| G1 | Vertical slice desktop + mobile | ✅ protótipo | `022ada9`, `docs/evidence/phase1/*` |
| G2 | Capítulos com fotos reais | ⛔ bloqueado | sem mídia própria (A–C, E, H, portfólio) |
| G3 | Fluxo comercial sandbox E2E | ✅ com simulador dev | `6a88da9`, E2E `private-flow.spec.ts`; Mercado Pago sandbox **não** testado (sem credenciais) |
| G4 | Isolamento, revogação e privacidade | ✅ local | `rls.test.ts`, `flow.test.ts`; revisão jurídica LGPD pendente |
| G5 | Performance, acessibilidade e preview | 🟡 parcial — frontend estático no ar em https://photographer-set77.vercel.app (2026-12-15), sem API | axe 0 violações, reduced motion, bundle; **sem** medição em aparelho real nem preview |
| G6 | Produção aprovada | ⛔ | requer G2, credenciais, revisão humana e autorização de deploy |

## Fases
### Fase 0 — Auditoria (este commit)
- **Arquivos:** `docs/audit/{DEVTOOLS_AUDIT,TECHNOLOGY_MAP,SHADER_RESEARCH,FRAME_BY_FRAME_ANALYSIS,ANIMATION_BLUEPRINTS,REUSABLE_ENGINES,REFERENCE_IMPLEMENTATION_MATRIX}.md` e `ASSET_MANIFEST.json`.
- **Donos:** reference-analyst, repo-auditor, production-orchestrator.
- **Riscos:** confundir hipótese com evidência. Cada documento separa "observado" de "inferido".

### Fase 1 — Filme óptico (feito, `022ada9`)
| Módulo | Arquivos | Dono |
|---|---|---|
| Motion core | `src/shared/motion/*`, `src/shared/media/video-scrub.ts` | motion-engineer |
| Lente / portal | `src/features/story/optics/*`, `OpticalFilm.tsx`, `LensPoster.tsx` | optics-webgl |
| Arquivo | `src/features/archive/ArchiveArc.tsx` | spatial-gallery |
| Capítulos / copy | `src/features/story/Chapters.tsx`, `src/content/*` | copywriter, visual-designer |
| Shell / rotas / i18n | `src/app/*`, `src/shared/i18n/*` | frontend-architect |

**Pendências:**
- Polir a sobreposição dos callouts em 1280×720.
- Ajustar a posição do arco no mobile.

**Dependência:** footage A–C para o cap. 01.

### Fase 2 — Portfólio, SEO e EN
- **Feito (2026-12-15):** pré-render por rota/idioma, metadados, JSON-LD mínimo, sitemap condicionado a `SITE_ORIGIN`, imagem social própria, EN completo em todas as superfícies públicas, formulário de orçamento corrigido.
- **Pendente:** portfólio com fotos próprias; revisão do EN; domínio.
- **Arquivos:** `src/features/archive/*`, `src/features/project/*`, `src/shared/i18n/*`, `public/robots.txt`, sitemap.
- **Donos:** spatial-gallery, copywriter, frontend-architect.
- **Dependências:**
  - Fotos próprias autorizadas (bloqueio).
  - Revisão humana do EN.
- **Risco:** publicar placeholder como portfólio. Por isso, os projetos ficam marcados como laboratório até existir mídia.

### Fase 3 — Área privada e comércio (feito localmente, `e740b67` + `6a88da9`)
| Módulo | Arquivos | Dono |
|---|---|---|
| Schema / RLS | `db/migrations/0001_private_core.sql`, `server/db/*` | backend-data |
| Auth (OTP / passkey) | `server/auth/*`, `src/features/account/*` | identity-privacy |
| Resgate QR / galeria | `server/gallery/*`, `src/features/events/*` | identity-privacy, backend-data |
| Commerce / webhooks | `server/commerce/*`, `server/payments/*` | commerce-payments |
| Entrega / mídia | `server/delivery.ts`, `server/media/*`, `server/storage.ts` | media-pipeline |
| Console | `server/admin/*`, `src/features/admin/*` | admin-operations |
| Testes | `tests/server/*`, `tests/e2e/*` | qa-security-reviewer |

**Para virar integração real:**
1. Credenciais sandbox do Mercado Pago.
2. Confirmar o manifesto de assinatura (MP-SIG).
3. Escolher o provedor de e-mail.
4. Adapter de storage (Supabase Storage ou S3 privado).
5. Projeto Postgres gerenciado.
6. Aplicar migration **somente** com autorização.

### Fase 4 — Validação e release
- **Donos:** performance-engineer, accessibility-reviewer, release-engineer.
- **Trabalho:**
  - Traces de performance em aparelhos reais (FPS não é declarado sem medição).
  - Matriz de viewports.
  - CI.
  - Deploy preview (só com autorização) e plano de rollback (`docs/09-QA.md`).

## Dependências externas (bloqueios)
| ID | Item | Quem resolve |
|---|---|---|
| MEDIA | Footage A–C, hero E, retrato H, fotos de portfólio com autorização dos retratados | fotógrafo |
| CREDS | Postgres / Supabase, Mercado Pago (sandbox e produção), e-mail transacional, domínio | proprietário |
| MP-SIG | Manifesto da assinatura do webhook do Mercado Pago não encontrado nas páginas lidas | confirmar na documentação oficial ou no painel antes de ativar |
| LEGAL | Termos, política de privacidade e LGPD; consentimento de imagem em eventos | jurídico |
| CONTENT | Bio, contatos, serviços e preços reais | proprietário |
| DEPLOY | Autorização para preview e produção | proprietário |
| DOMAIN | Domínio público definitivo; o build lê `SITE_ORIGIN` para canonical, hreflang, OG e sitemap | proprietário |
| EN-REVIEW | Revisão humana do inglês (hoje rascunho semântico) | proprietário / tradutor |

## Riscos técnicos
| Risco | Mitigação |
|---|---|
| Upload que falha depois de gravar arquivos deixa órfãos no storage | job de varredura ou gravação em `tmp/` com rename após o commit (pendente) |
| O adaptador do Mercado Pago verifica a assinatura com um manifesto inferido | provedor bloqueado por configuração até confirmar; testes offline apenas |
| E2E limpa `ps.rate_limits` antes de rodar | só no banco dev local; os limites em si não foram alterados |
| Peso do WebGL em aparelho fraco | chunk lazy, `LensPoster` como fallback, reduced motion; tiers após medição |
| `verify_manifest` falha num clone novo | `references/media` e `references/study` são gitignored por direito autoral; documentado |
