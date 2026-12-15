# OPERAÇÃO KINORIA: auditoria técnica

Data: 15/12/2026. Ambiente: container Linux sem GPU, Chromium headless (Playwright 1.63) com ANGLE/SwiftShader e uma sessão CDP passiva.
Escopo: https://kinoria.studio/, a gravação `addons/kinoria/evidence/reference.mp4` (REF-008), fontes públicas e os repositórios internos SimFly e GOJET.

Regra de leitura: cada afirmação traz o grau de evidência.
- **[O] Observado** nesta sessão, com arquivo de evidência local.
- **[D] Documentado** por fonte externa, com URL.
- **[I] Inferido**: hipótese a confirmar, nunca usada como fato.

Material de estudo NÃO é publicado. `addons/kinoria/evidence/`, `addons/kinoria/captures/` e `var/` estão no `.gitignore`. Screenshots e JSON da sessão ficam no scratchpad local.

## 1. Disponibilidade dos recursos (checada antes de implementar)
| Recurso | Estado | Evidência |
|---|---|---|
| kinoria.studio (DNS + HTTPS) | **Acessível** [O]. A nota "DNS falhou" do add-on vem do ambiente do autor do pacote, não deste. | `curl` 200 text/html, 109.551 B em 0,51 s |
| Playwright + CDP | Acessível [O] | `var/kin/live.mjs`, `var/kin/walk.mjs` (não versionados) |
| GPU física | **Indisponível** [O]. Renderer: `ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero)))` | sessão `desk/session.json` |
| Gravação de referência | Disponível. 832×464, 30 fps, 3032 quadros, 101,05 s, h264 658 kbps. **Não é 4K.** | `ffprobe`; `scripts/frames.py` reproduziu `evidence/frames.csv` (Δluma máx 0,0) |
| MANIFEST do add-on | 26/26 sha256 e tamanhos conferem [O] | commit ffecabe |
| refs.gallery/projects/kinoria | **Bloqueado**: HTTP 429 (já 429 na Fase 0) | relatório do fetch, 15/12/2026 |
| cssdesignawards.com/sites/kinoria/50260 | **Sem conteúdo**: HTTP 202 e corpo vazio | idem |
| webgl.souhonzan.org/entry/?v=3284 | Lido: post de "doxas", 17/11/2026 | idem |
| SimFly `simfly/v28-approved-baseline` | **Agora acessível** (era 403 na Fase 0). Está em `ogomes777/777-labs-aviation` @ 340bb7d | `git fetch --depth 1` somente leitura |
| GOJET | Acessível: `claude/keen-brahmagupta-br6vsn` @ 7d0a234, `set77/city-scroll-story` @ b33d7a9, `set77/gojet-flow-mvp` @ 9da9269, `set77/cities-glass-theme` @ 8164548 | idem |
| Fotos/filmes próprios de Pedro Masson | **Ausentes** em todos os pacotes. Os ZIPs de mídia só trazem os 27 vídeos de referência (WhatsApp). | inventário da Fase 0 |

## 2. Arquitetura observada da referência
### 2.1 Entrega e build
- Documento HTML de 109.551 B, `cache-control: public, max-age=0, must-revalidate`, codificação zstd [O].
- Chunks ESM com hash (`intro-Btfes0-F.js`, `three.core-DCtJyEzy.js`, …) e `preload-helper-BlTxHScW.js` via `modulepreload` [O]. O nome `preload-helper` é o helper padrão do Vite/Rollup, então o bundler provável é o Vite [I].
- Comentários no HTML [O]: `kaddr src/addr.js`, `kcur-head`, `kcur-body src/cursor.js` ("tools/_inline_heads.mjs copies it here"); `?dzperf=1 … /perf/dzperf.js` (instrumentação opcional do autor). Existe uma referência textual a `vercel` [O]. O documento foi servido por Cloudflare: `/cdn-cgi/rum` e `static.cloudflareinsights.com` [O].
- Total de 337 requisições no carregamento + intro: 336 com status 200 e 1 com 204, sem falhas [O].

| Grupo | Requisições [O] | Leitura |
|---|---|---|
| `/assets/hero/bake/` | 147 WebP + `frames.json` | sequência de quadros pré-renderizada ("hero_baked") [I: usada como plano de fundo scrubável] |
| `/assets/hero/gesture/` | 73 WebP + `frames.json` | sequência do gesto da mão [I] |
| `/assets/hero/finder/` | 7 (incl. `barrel.json`, `barrel_layers.json`) | camadas do barril/visor [I] |
| `/assets/hero/plate/` | 3 (ex.: `bench_v2b_3344.webp`) | placas de fundo |
| `/assets/hero/flow_field.webp` | 1 | campo de vetores [I: o líquido "viscoso" citado pelo souhonzan] |
| `/assets/models/` | `loop_camera_premwhite_eye_ktx2_2048.glb` (5,95 MB), `loop_hand_scan_ktx2.glb` (1,42 MB), `loop_hand_scan_thickness.json` | câmera e mão escaneada, texturas KTX2 2048. O mapa de espessura sugere subsurface na pele [I] |
| `/basis/basis_transcoder.{js,wasm}` | 2 | transcoder Basis Universal (nome do arquivo) [O]; KTX2 → formato da GPU |
| blobs `image/ktx2` | 9 fetches (4,87 MB) | texturas KTX2 servidas como blob [O] |
| `/sound/v2/` | 41 (11 wav + 30 mp3) | foley e ambiência; nomes na §2.4 |
| `/assets/details2/`, `/assets/relief`, `/assets/textures/kinoria_wordmark_{kinoria,exposed}.png` | 13 | detalhes e o wordmark "exposto" |
| `/fonts/Archivo/Archivo-Variable.woff2` | 1 | Archivo Variable 100–900, a única família em `document.fonts` [O] |
| `/fotd/fwa_fotd_top_right.png` | 1 | fita FWA no canto superior direito [O]. É a única prova de prêmio vista diretamente. |

### 2.2 Módulos JS (nomes de arquivo [O]; função [I] pelo nome e pelos logs)
`intro` (2 chunks), `heroui`, `hero_baked`, `motion`, `rail`, `rows`, `rows_split`, `seam`, `sound`, `statement`, `face`, `flow_test`, `lite`, `mobile_intro`, `touch_axis`, `bitmaptex`, `details_copy`, `va`, mais `three.core` e `three.module`. Fora de `/assets`: `/SHOT/shader.js`, `/SHOT/warm.js` e `/SHOT/warm_worker.js`.
- `lite` e `mobile_intro` [O]. Há um caminho leve e uma intro móvel distintos [I].
- `warm_worker.js` + o log "[finder] warmed 11 passes" [O] indicam aquecimento de shaders/programas, em parte num Worker [I].

### 2.3 Renderização (CDP + hook passivo de `getContext`)
- three.js confirmado pelo console [O]: `THREE.WebGLRenderer: KHR_parallel_shader_compile extension not supported.`
- Canvas principal [O]: WebGL2 2000×1250 exibido em 1440×900, ou seja, DPR efetivo ≈1,39 com viewport de DPR 1. Isso sugere uma escala própria de resolução [I]. Atributos: `alpha:true, antialias:false, depth:true, stencil:false, premultipliedAlpha:true, preserveDrawingBuffer:false, powerPreference:"default"`.
- Há um segundo contexto WebGL2 1440×900 com `antialias:true` e CSS 0×0, fora da tela [O]. O log "[intro] the eyepiece's context given back" [O] indica um contexto próprio para a ocular, liberado ao fim da intro [I].
- "GPU stall due to ReadPixels" [O] mostra leitura de pixels da GPU (amostragem de luminância/foco do visor? [I]).
- Logs de aquecimento [O]: `[flow] scene warmed in 1236 ms, programs 4 -> 20 … 렌즈 5, 배경 1, 안쪽 4, 텍스처 6`, depois `programs 20 -> 26`, `fall warmed in 124 ms, programs 27` e `28 -> 28`. São ~28 programas de shader, compilados por cena antes de exibir. Os contadores indicam 5 lentes, 1 fundo e 4 elementos internos [O: texto do log].
- DOM em regime [O]: 1388 nós, 233 `<i>` e 101 `<span>`. O texto é quebrado por letra/palavra para a animação tipográfica [I]. Heap JS de 12 MB.
- `document.documentElement.scrollHeight` = 900 = viewport [O]. **Não há rolagem nativa.** Roda, toque (`touch_axis`) e teclado dirigem uma timeline virtual [I, consistente com os módulos].
- A primeira sonda (`live.mjs`) chamava `getContext` em canvases que ainda não tinham contexto. Os dados de canvas daquela execução estão **contaminados** e foram descartados. A segunda sonda (`walk.mjs`) só intercepta as chamadas feitas pela página.

### 2.4 Som [O: nomes de arquivo; o uso é I]
`hero_settle, flash, main_shutter, shutter_a/b, advance_a/b, roll_end, leader_pull, tin_hover_a/b/c, tin_select, lamp_on, walk_click, walk_end, walk_whir, reroll_a/b, drop_whoosh, mouse_air, zoom_friction, print_pass, paper_float/slide/touch_a/b/air, water_touch_a/b, swim_in, dry_tick, photo_slide, photo_place, section_turn, section_move_p, section_bed, dark_room, room, footer_touch`.
Esses nomes confirmam o vocabulário do ritual sem depender da gravação: escolher a lata do filme (`tin_*`), puxar a ponta (`leader_pull`), disparar, avançar o filme, fim do rolo, revelação em líquido (`water_*`, `swim_in`), secagem (`dry_tick`), cópia na mesa (`photo_place`).

### 2.5 Texto da página [O]
"35MM · FULLY MECHANICAL · NO BATTERY"; "ONLY A CAMERA — There is no light meter on it…"; "Look closer →"; navegação 01 DETAILS / 02 SHOT / 03 ARCHIVE / 04 ABOUT; "ZERO EXPOSURES … ONE AT A TIME NO RETRIES A ROLL OF FILM GIVES YOU THIRTY-SIX FRAMES AND NO SCREEN TO CHECK THEM ON…". **Não reaproveitamos esse texto.** A copy do PHOTOGRAPHER SET é própria (`src/content/copy.ts`).

### 2.6 Sessão interativa (`walk.mjs`, 15/12/2026, 22 passos de roda de 900 px)
- Probe passivo [O]: a página pede **3 contextos WebGL2**.
  1. `antialias:false, premultipliedAlpha:false, powerPreference:"high-performance"`.
  2. `antialias:true, high-performance`. É a ocular [I].
  3. O canvas principal, `antialias:false, premultipliedAlpha:true, default`.
- Também pede ~22 contextos 2D. Os relevantes:
  - **64×36 `willReadFrequently`**: amostragem de luminância em baixa resolução. Hipótese: fotômetro ou exposição automática do visor [I].
  - 960×540 e 480×270 `willReadFrequently`: leitura em meia e quarta resolução [I].
  - 3840×633: faixa larga [I: textura de tipografia].
  - 1440×900 ×2.
- Há 1 `AudioContext` [O].
- **Workers** [O]: `/SHOT/warm_worker.js`, `/assets/print_worker-zdbnu0dF.js` e 5 workers `blob:`, 4 deles com a mesma URL. O pool de 4 bate com o padrão do `KTX2Loader` do three.js (`workerLimit` 4) [I]. O nome `print_worker` sugere que as cópias são processadas fora da thread principal [I].
- `scrollY` = 0 e `scrollHeight` = 900 em todos os 23 estados [O]. Confirma a timeline virtual: a roda não rola o documento.
- Sequência capturada:
  - `w00`: loader dentro da ocular, com HUD "97%".
  - `w03`: recuo pela ocular mostrando a câmera na mesa.
  - `w06`–`w07`: "TWENTY-SIX → THIRTY-SIX DECISIONS".
  - `w14`: frase com imagem embutida, "it only [pilha de papéis] needs this much".
  - `w22`: "THIS ROLL IS FOUR SHOTS" e "CHOOSE YOUR ROLL".
  - O `innerText` parou em "THIRTY-SIX DECISIONS" enquanto o canvas seguia: o texto dos capítulos seguintes é desenhado no WebGL e não fica no DOM [I].
- **Limite:** sob SwiftShader, 22 passos levaram ~460 s e não chegaram ao visor (C5). O visor, a revelação e o arquivo foram estudados **só pela gravação**.

## 3. Fontes externas
| Fonte | O que diz [D] | Uso |
|---|---|---|
| webgl.souhonzan.org/entry/?v=3284 (doxas, 17/11/2026) | Seção do meio com "visor para tirar uma foto", visor redondo "parecido com Leica"; fundo "líquido viscoso" (o autor do post supõe que seja o revelador); 3D e direção "de nível muito alto". Autoria de "Seunghyuk Kim" apenas como **suposição** do blogueiro. Tags: WebGL, GLSL, demo. Nenhuma licença. | Confirma visor e líquido. Não confirma a autoria. |
| refs.gallery, CSSDA | Bloqueados (429 / 202 vazio) | Os créditos do `SOURCES.md` do add-on (autor, FWA 2026, CSSDA) ficam **sem reconfirmação** nesta sessão. Só a fita FWA servida pelo próprio site foi vista. |

**Licença:** nenhuma fonte concede reuso de código, modelos, texturas, sons, fonte ou texto da Kinoria. Tudo é tratado como proprietário: estudamos o mecanismo e reimplementamos do zero (ver `asset-rights.csv`).

## 4. Repositórios internos (somente leitura, sem alteração)
| Repo @ commit | O que serve à Operação Kinoria | Decisão |
|---|---|---|
| `777-labs-aviation` `simfly/v28-approved-baseline` @ 340bb7d (25/11/2026) | `src/experience/quality.ts`: detecção de renderer por software (`swiftshader\|llvmpipe`) → tier `lite`, overrides `?quality=`/`?motion=` e preferência de movimento persistida. `director.ts`: valores contínuos num objeto `frame` lido no ticker, sem re-render React, e estado discreto numa store. `scripts/qa-cpu.mjs`: mede **ms de CPU por quadro** do loop, em vez de FPS sob SwiftShader. `qa/RELEASE_REPORT.md`: declara honestamente o limite do SwiftShader. `CabinGallery`: troca para scroll-snap nativo em mobile/reduzido. `ASSETS_E_LICENCAS.md`: todo asset é gerado pelo projeto, inclusive mídia renderizada da própria cena. | **Adotar o padrão, reescrito:** tier por capacidade, separação contínuo/discreto, métrica de CPU por quadro e fallback nativo da galeria. O repo não tem LICENSE, mas é da mesma organização. |
| `gojet-set77` `set77/city-scroll-story` @ b33d7a9 | `CityPortal`: `<dialog>` aberto por hash (`#cidade/slug`), `pushState`, retorno ao hash anterior e Escape. `CityCollection`: lightbox com ←/→, `aria-live` "n / total" e crédito/fonte por imagem. | **Adotar o padrão** no detalhe da galeria espacial: abrir/fechar preserva o índice e o foco volta ao card. |
| `gojet-set77` @ 7d0a234 | `useFirstRide` (scrub de vídeo all-keyframe), i18n boot | Já registrado na Fase 0. DepthGallery/BoxCarousel continuam **proibidos** (licença "Originkit" não verificada). |

## 5. Bloqueios e limites registrados
1. **Sem GPU:** FCP 38,5 s e ~0,2 rAF/s por ~450 s; 20–36 rAF/s depois de ~500 s. Isso é um limite do SwiftShader, **não** o desempenho real da Kinoria. Nenhum FPS da referência é afirmado.
2. A gravação mostra um monitor filmado por celular, com reflexos e movimento de mão. A taxa de 30 fps é a do vídeo, **não** a de renderização. O português na tela vem da tradução do navegador.
3. Créditos externos não reconfirmados (§3).
4. Faltam fotos e filmes próprios de Pedro. Sem eles, o ritual usa **cenas de laboratório procedurais próprias, rotuladas como tal**, com fonte substituível. Essa necessidade técnica está comprovada (ver o pedido no `LOGBOOK`).
5. Não coletamos cookies, tokens, source maps, bundles ou assets: só metadados de rede, console, contexto e texto visível.
