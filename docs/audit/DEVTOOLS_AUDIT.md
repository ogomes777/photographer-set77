# DEVTOOLS_AUDIT — auditoria técnica das referências públicas

> **Status:** estudo interno. Nada aqui autoriza reutilizar código, shaders, fontes, modelos, imagens, áudio ou marcas desses sites.
> Os shaders capturados, screenshots e JSON brutos ficaram fora do repositório (scratchpad da sessão de 2026-12-14). Este documento cita trechos curtos apenas como **evidência** do mecanismo observado.
> Mapeamento para o nosso produto: `REFERENCE_IMPLEMENTATION_MATRIX.md`. Tecnologias: `TECHNOLOGY_MAP.md`.

**Escopo coberto:** os 5 sites com domínio identificado em `references/INDEX.md` (REF-008, 009, 010, 011, 025), em desktop 1440×900 e mobile 390×844 emulado. As 23 referências restantes não têm site público identificado (ver busca de domínios ao final). Para elas, o mecanismo vem só da análise quadro a quadro das gravações (`FRAME_BY_FRAME_ANALYSIS.md`).

**Ressalvas que valem para todos os números:**
- Render por software (SwiftShader). Long tasks, FCP e heap não representam aparelhos reais.
- **Nenhum FPS foi medido.**
- A emulação mobile não é um aparelho físico.

---

Data: 2026-12-14. Autor: reference-analyst (subagente). Coleta automatizada com Playwright, Chromium headless e CDP.

## Método e limites (ler antes)
- **Ambiente:** container Linux na nuvem. Chromium headless com WebGL **SwiftShader (render por software)**: `ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero)))`. Toda métrica de performance aqui (long tasks, FCP, heap) **não representa** dispositivos reais. Também não medimos FPS de nenhum site. O texto "13fps" que aparece no HUD do 35mm é um contador do próprio site, rodando neste ambiente lento.
- **Viewports:** desktop 1440x900 a DPR 1. Mobile 390x844 a DPR 1, com `isMobile`, `hasTouch` e user-agent de iPhone (emulação; não é um iPhone real).
- **Instrumentação injetada antes dos scripts da página:**
  - wrap de `HTMLCanvasElement.getContext` (registra tipo e atributos de cada contexto);
  - wrap de `shaderSource` em WebGL1/2 (shaders salvos em `<site>/shaders/`, somente para estudo);
  - wrap de `getExtension`;
  - wrap de `addEventListener` (contagem de wheel, touch, pointer e scroll);
  - PerformanceObserver para LCP, CLS e longtask.
- **Rede:** eventos CDP `Network.*`. Os bytes são `encodedDataLength`, ou seja, o tamanho transferido com cache frio. Os bodies de JS e CSS foram lidos em memória para buscar assinaturas e versões e **não foram salvos**. As exceções foram baixadas uma vez, para leitura, em pastas próprias: `tiiny/src/app.js` (16 KB) e `vvisual/src/bundle.js`.
- **Assets de terceiros:** nenhuma fonte, modelo, vídeo ou imagem foi baixado para reuso. Modelos e vídeos estão apenas listados por URL.
- **Screenshots:** salvos em `<site>/shots/` (PNG, DPR 1). As folhas de contato `sheet_*.png` e `contact_*.png` são mosaicos reduzidos.
- **Convenção do relatório:**
  - **observado**: há evidência citada (global, URL, string, header ou shader);
  - **hipótese**: inferência sem prova direta.
- **Performance:** `performance.memory` no headless fica arredondado (9.5 MB em vários sites). Não use esse número.

## Artigo técnico do 35mm (Codrops, 30/05/2025)
O acesso via WebFetch funcionou (o curl tinha recebido 403). O artigo é "Deconstructing the 35mm Website", de **Chakib Mazouni**, e cita a URL https://35mm-one.vercel.app/. O site auditado, lab.chakibmzn.com/35mm/, é a versão atual no domínio do autor. O que o autor declara:
- **Pipeline:** modelou a Canon F-1 no **Blender** e a exportou para **Three.js**. Lá ficam o pós-processo e os efeitos 3D. Usa `SobelOperatorShader`, `ShaderPass`, `WebGLRenderTarget`, `Raycaster` e `luminance`, com imports `three/addons/...` (Three via npm).
- **Contorno Sobel:**
  - Cada grupo de mesh recebe uma cor única, para que o Sobel encontre bordas entre as peças.
  - A lógica do Sobel foi movida para uma função `sobel()` e recebe um threshold: valores acima de 0.001 viram branco pleno, então todas as linhas têm a mesma intensidade.
  - `resolution` = janela × `min(devicePixelRatio, 2)`.
- **Hover:**
  - Duas `WebGLRenderTarget`s (A sem a peça em hover, B só com ela). Um `Raycaster` mapeia o UUID da mesh para o grupo (`selectedMeshName`).
  - Essas duas renders entram no shader como `tDiffuse1`/`tDiffuse2`.
  - A tentativa de somar as texturas falhou. A solução foi gravar a distância até a câmera (normalizada de 0–20 para 0–1) no alpha e, no shader, mostrar o contorno da superfície mais próxima.
- **Rolo de filme:**
  - `PlaneGeometry` 60×2 com 100×10 segmentos; `ShaderMaterial` double-sided, transparente, `depthWrite:false`, blending `MaxEquation`.
  - Uniforms: `uPlaneWidth`, `uRadius`=2, `uXZfreq`=3.525, `uYfreq`=2.155, `uOffset`, `uAlphaMap` (alpha-map.jpg), `uImages` (film-texture.png), `uRepeatFactor`, `uImagesCount`, `uFilmColor` (laranja de `window.colors`).
  - No vertex shader, `theta` vem de x e o vértice vai para um cilindro via cos/sin(`uXZfreq*theta+uOffset`), com y deslocado por `theta*uYfreq`.
- **Scroll:** timeline GSAP com ScrollTrigger (`start:"top bottom"`, `end:"bottom top"`, `scrub:true`, `invalidateOnRefresh:true`) que anima `uOffset` até 10.
- **O que o artigo não cobre:** Lenis, framework, build, compressão glTF/Draco/KTX2, baking e otimizações mobile (além do cap de DPR 2).
- **Confirmação no site ao vivo (observado):** os shaders capturados batem com o artigo, ponto por ponto. Detalhes na seção do 35mm.

## refs.gallery/projects/kinoria
Nova tentativa única com curl, user-agent de navegador: **HTTP 429** (rate limit). Não insistimos e não houve contorno.

---

## 1. KINORIA: https://kinoria.studio/ (REF-008)
**Resumo:**
- Experiência imersiva, de tela única, sobre um conceito de câmera rangefinder mecânica ("KINORIA 135: an interactive film camera concept. Pick a film, look through the viewfinder and take four photos." — meta og).
- É o site mais pesado do conjunto: ~22 MB e 443 requests no desktop.
- **Three.js r185** em build modular próprio (hipótese de Vite), sem GSAP ou Lenis. Tem pipeline de pós-processo inteiramente custom e frames pré-renderizados.

**Frameworks / libs (observado):**
- three.js **r185**: `window.__THREE__ = "185"`, com os chunks `/assets/three.module-cPR_ZFD8.js` e `/assets/three.core-DCtJyEzy.js` (modulepreload).
- **KTX2/Basis:** `/basis/basis_transcoder.wasm` (247 KB), 9 respostas `image/ktx2` e a string `KTX2Loader` ×54. GLBs com textura KTX2: `assets/models/loop_camera_premwhite_eye_ktx2_2048.glb` (5.95 MB) e `assets/models/loop_hand_scan_ktx2.glb` (1.42 MB, mais `loop_hand_scan_thickness.json`).
- **Módulos próprios:** `intro`, `heroui`, `hero_baked`, `rail`, `seam`, `touch_axis`, `sound`, `mobile_intro`, `SHOT/shader.js`, `SHOT/warm.js`. O console registra `[finder] warmed 11 passes` (pré-aquecimento de programas).
- **GSAP, Lenis, React e Vue:** não observados (sem globals e sem strings de registro).
- **Áudio:** 41 MP3 em `/sound/v2/` (hero_settle, flash, main_shutter, lamp_on, footer_touch…), somando 2.5 MB.
- **Hospedagem:** Cloudflare (`server: cloudflare`, `cf-cache-status: HIT`) e Cloudflare Web Analytics. Header principal: `cache-control: public, max-age=0, must-revalidate`, sem CSP e sem x-powered-by.

**Mídia "baked" (observado):**
- 146 WebP em `/assets/hero/bake/` e 144 em `/assets/hero/gesture/`, com `frames.json` em cada pasta. É uma sequência de quadros pré-renderizados, tocada como "vídeo" (o pull de foco sobre a câmera na mesa).
- Mais `/assets/opens/` (20 imagens), `/assets/details2/` (14), `/assets/hero/finder/` (barrel.json, barrel_layers.json) e `/bench/assets/bench/seq/`.
- Não há `<video>`. Total de imagens: 11.4 MB no desktop.

**WebGL e shaders (observado; 109 arquivos únicos em `kinoria/shaders/`):**
- **Contextos:** 1 canvas WebGL2 de tela cheia (attrs `antialias:false`, `premultipliedAlpha:false`, `powerPreference:"high-performance"`), 1 canvas 2D overlay e `canvas#kc-cv` (fixed, z-index 2147483647, `pointer-events:none`) para o **cursor customizado**. Há ainda ~25 canvas 2D auxiliares (texturas de texto e UI).
- **DPR usado:** 1 (canvas 1440x900 em 1440x900 CSS, no ambiente com DPR 1).
- **Visor/cano da lente:** `uBarrelAspect`, `uBulge`, `uWarpN`, `uAp` (retângulo da abertura), `uOpen`, `uApGrow`, `uApSoft`. Comentários no shader: "the aperture in the barrel's uv", "the PICTURE: 0 = in the aperture, 1 = the screen". O buraco do visor cresce até virar a tela inteira; essa é a transição de entrada.
- **Bokeh/DOF:** `uniform float uCoC…`, amostragem em disco `vec2(cos(a), sin(a)*uAspect) * t * uCoC` com `texture2DLodEXT`. É o desfoque de lente controlado pelo foco.
- **Pós-processo próprio:**
  - blur gaussiano separável (`uDir`, `uInv`, `uCo[R]`);
  - bright-pass (`uThreshold`), que alimenta um bloom;
  - DOF (`uMaxCoC`);
  - composição final com `uHalo`/`uHaloTint` (halação de filme), `uVignette`, grão animado (`uGrainPx`, `uGrainChroma`, `uGrainFps`, `uGrainProd`) e um "shoulder" suave de tonemapping (comentário no shader: "THE SHOULDER is a soft saturation, never a clamp").
- **Campo fluido reativo ao ponteiro:** `uVel` ("accumulated cursor velocity"), `uPush` ("how hard the field advects itself"), `uCurl` (curl noise). Tinta ou fumaça que segue o mouse ou o toque.
- **Emulsão e "stir":** LIC (`uLicBias`), `uStir`, `uStreakAmt`, `uGreenTint` e um atlas de quadros (`uFrames`, `uCols`).
- **Mão escaneada:** shader de pele com SSS (`SHADER_NAME HAND`, `uSSS`, `uSSSWrap`, `uSSSTint`, `uNailSpec`).
- **Foto impressa:** dente de papel e lâmpada (`uToothImg`, `uLamp`, `uLampDir`, `uDefocus`).
- **Partículas de poeira:** piscam e fazem fade por distância (`uBlinkMin/Max`, `uNearFadeStart`).

**Scroll e interação (observado):**
- `html`/`body` com `overflow:hidden`, `scrollY` sempre 0 e scrollHeight igual ao viewport: **rolagem virtual**.
- Listeners de `wheel` na window (non-passive no mobile), `pointermove` ×5 e `touchmove` em DIV.
- Wheel ou touch avançam a narrativa, como mostram as capturas `wheel_1..4`.
- Sem pin-spacers.
- Mouse: diff de 2.736 px entre `mouse_a` e `mouse_b` (bbox 184,188 → 1431,713). É o cursor custom e, possivelmente, o campo fluido; não deu para separar os dois.

**CSS motion (observado):**
- keyframes `bootturn`, `bootbreathe`, `kr-sb`, `kl-in`, `kl-adv`, `kl-pull`;
- easings `cubic-bezier(.22,.61,.36,1)`, `(.45,0,.2,1)`, `(.6,0,.25,1)`, `(.32,0,.67,0)`, `(.33,1,.68,1)` e, no JS, `(.165,.84,.44,1)`;
- `mix-blend-mode`: plus-lighter, overlay e soft-light;
- 1 `clip-path`, 1 `backdrop-filter`, `scroll-behavior:none`.

**Fontes:** Archivo variável (100–900), self-hosted (`/fonts/Archivo/Archivo-Variable.woff2`, 89 KB), `font-display: block`. Licença não verificada.

**Composição (screenshots `kinoria/shots/sheet_desktop_all.png` e `sheet_mobile_all.png`):**
- **Preloader:** HUD de visor (cantos, "KINORIA", "f 2.0", percentual em vermelho, "1/60") sobre uma cena quente e desfocada com lâmpadas. No desktop chegou a 52% → 100%.
- **Revelação:** pull de foco revela uma rangefinder prata sobre mesa de madeira escura, com cópias fotográficas e lupa. A moldura creme do visor se abre e vira a página.
- **Seções tipográficas:** caixa-alta, centralizadas, brancas sobre preto com fumaça/cortina cobre ("THIRTEEN/SEVENTEEN EXPOSURES", "THIRTY-SIX DECISIONS", "ONE STROKE ONE FRAME", "ONE AT A TIME · NO RETRIES"), com a câmera 3D girando sobre o texto.
- **Lista de frases:** desfila em seguida ("Keeps Soft Corners / Into The Frame / No Battery Needed / One Stroke A Frame / Room For Thirty-Six").
- **Elementos fixos:** trilho lateral com índice vertical, botão "+ MENU" e selo amarelo de prêmio no canto.
- **Paleta:** #000/#050505, cobre rgb(203,148,118), creme rgb(242,237,228), verde rgb(110,171,114).

**Dados brutos:**
#### kinoria — desktop (1440x900)
- HTTP 200 · 443 requests · 21.90 MB transferidos (encodedDataLength CDP, sem cache)
- Por tipo: images 354/11.36 MB, models 2/7.03 MB, audio 41/2.49 MB, js 35/632 KB, wasm/glsl 1/247 KB, fonts 1/89 KB, document 1/39 KB, json 6/32 KB, css 1/2 KB, other 1/1 KB
- Hosts: kinoria.studio×427, (blob/data)×15, static.cloudflareinsights.com×1
- Timings (navigation): TTFB 104 ms · DCL 668 ms · load 668 ms · FCP first-paint:240, first-contentful-paint:36056 · LCP None · CLS 0.0796 · long tasks 140 (541644 ms) · JS heap {'usedJSHeapMB': 9.5, 'totalJSHeapMB': 9.5}
- Canvas: 4 1440x900 css 1440x900 dpr 1 pos fixed; 1440x900 css 1440x900 dpr 1 pos static; 300x150 css 0x0 dpr None pos absolute; 1440x900 css 1440x900 dpr 1 pos absolute · contexts pedidos: Counter({'2d': 25, 'webgl2': 3}) · shaders compilados 134 (únicos 109)
- WebGL extensions pedidas: EXT_color_buffer_float, WEBGL_clip_cull_distance, OES_texture_float_linear, EXT_color_buffer_half_float, WEBGL_multisampled_render_to_texture, WEBGL_render_shared_exponent, EXT_texture_filter_anisotropic, KHR_parallel_shader_compile, EXT_disjoint_timer_query_webgl2, WEBGL_compressed_texture_astc, WEBGL_compressed_texture_etc1, WEBGL_compressed_texture_etc, WEBGL_compressed_texture_s3tc, EXT_texture_compression_bptc, WEBGL_compressed_texture_pvrtc, WEBKIT_WEBGL_compressed_texture_pvrtc, WEBGL_lose_context
- Context attrs: {"alpha": true, "depth": true, "stencil": false, "antialias": false, "premultipliedAlpha": false, "preserveDrawingBuffer": false, "powerPreference": "high-performance", "failIfMajorPerformanceCaveat": false}
- Listeners (wrap addEventListener): {"wheel:window": 2, "pointermove:window": 5, "keydown:window": 5, "keydown:document": 1} · wheel non-passive: None
- Scroll: scrollHeight doc 900 · html/body overflow hidden/hidden · após wheel/touch: window.scrollY=0 · elementos rolados: [] · pin-spacers 0
#### kinoria — mobile (390x844, isMobile, UA iPhone)
- HTTP 200 · 409 requests · 18.97 MB transferidos (encodedDataLength CDP, sem cache)
- Por tipo: images 323/8.43 MB, models 2/7.03 MB, audio 41/2.49 MB, js 33/630 KB, wasm/glsl 1/248 KB, fonts 1/89 KB, document 1/39 KB, json 5/27 KB, css 1/2 KB, other 1/1 KB
- Hosts: kinoria.studio×394, (blob/data)×14, static.cloudflareinsights.com×1
- Timings (navigation): TTFB 345 ms · DCL 830 ms · load 830 ms · FCP first-paint:540, first-contentful-paint:8564 · LCP None · CLS 0.0000 · long tasks 113 (132240 ms) · JS heap {'usedJSHeapMB': 9.5, 'totalJSHeapMB': 9.5}
- Canvas: 3 390x844 css 390x844 dpr 1 pos static; 300x150 css 0x0 dpr None pos absolute; 390x844 css 390x844 dpr 1 pos absolute · contexts pedidos: Counter({'2d': 44, 'webgl2': 3}) · shaders compilados 110 (únicos 95)
- Scroll: scrollHeight doc 844 · html/body overflow hidden/hidden · após wheel/touch: window.scrollY=0 · elementos rolados: [] · pin-spacers 0

**Limitações:**
- Com SwiftShader, cada screenshot levou 17–26 s, o preloader ~100 s e a sessão desktop ~9 min.
- Long tasks (541 s no desktop), FCP de 36 s e LCP ausente são artefatos do render por software.
- A interação de "escolher filme / tirar 4 fotos" não foi exercitada.

---

## 2. 35mm: https://lab.chakibmzn.com/35mm/ (REF-009)
**Frameworks / libs (observado):**
- **Astro 6.0.4:** `<meta name="generator" content="Astro v6.0.4">`, bundle `/_astro/index.astro_astro_type_script_index_0_lang.BdKCaWNn.js` (939 KB descomprimido, 275 KB transferidos).
- **three.js r168:** `window.__THREE__="168"`.
- **GSAP 3.11.0 + ScrollTrigger:** banner "GSAP 3.11.0"; strings `ScrollTrigger` ×12 e `gsap.registerPlugin` ×5. O artigo confirma.
- **Lenis 1.1.13:** string de versão junto de "lenis". A classe `lenis` está em `DIV#scroll-container` (`h-[100dvh] overflow-y-scroll`), então quem rola é esse container, não o window.
- **lil-gui:** `DIV.lil-gui` no DOM e a fonte "lil-gui" em `document.fonts`. O painel de debug está na produção.
- **Tailwind:** hipótese, pelas classes `h-[100dvh]`, `md:top-[50vh]`, `px-[var(--grid-gap)]`.
- **Hospedagem:** Cloudflare (`server: cloudflare`) + Insights. Sem CSP. O header `set-cookie: last-project=/35mm` sugere um hub "lab".

**Assets (observado):**
- **Modelos GLB:**
  - `https://lab.chakibmzn.com/cannonF1_v2.glb` (124 KB);
  - `/filmBox1020Glb/kodak%20ultramax.glb` (318 KB);
  - `/filmRoll512Glb/kodak%20ultramax.glb` (342 KB).
  - As texturas vêm embutidas: 12 `blob:` jpeg/png gerados pelo GLTFLoader.
  - Nenhum `draco_decoder`/wasm foi requisitado. Logo, os modelos não usam Draco (hipótese forte). Strings de DRACO/KTX2/Meshopt aparecem só porque o GLTFLoader vem inteiro no bundle.
- **Texturas:** `/35mm/alpha-map.jpg`, `/film-texture.png` e camadas da emulsão em `/images/scan/256/{film-base, subbing-layer, red/green/blue-light-sensitive-layer, yellow-filter, uv-filter}.jpg`.
- **Fontes:** Inter-VariableFont.ttf com **456 KB** (TTF sem compressão: o maior asset depois dos modelos) e B612 Mono Regular/Bold woff2.

**WebGL e shaders (observado; 8 arquivos em `35mm/shaders/`):**
- **Contextos:** 1 WebGL2 em `canvas#webgl` (fixed, z-10, 1440x900 a DPR 1, `antialias:true`) + 1 contexto 2D offscreen.
- **Rolo de filme (vertex):**
  - `float theta = -(PI*np.x)/(uPlaneWidth*0.5); np.x=cos(uXZfreq*theta+uOffset)*uRadius; np.y+=theta*uYfreq; np.z=sin(uXZfreq*theta+uOffset)*uRadius;`
  - É uma hélice; `uOffset` é ligado ao scroll.
- **Rolo de filme (fragment):** alpha-map repetido `uImagesCount` vezes (perfurações), tingido com `uFilmColor`. As imagens viram negativo (`(1.-images.r)*ceil(images.r)*uFilmColor.r*0.4`), e o verso fica mais escuro via `gl_FrontFacing`.
- **Sobel (pós):**
  - Kernel 3x3 (`const mat3 Gx = mat3(-1,-2,-1,0,0,0,1,2,1)`) em `tDiffuse1` e `tDiffuse2`, com `G = G > 0.001 ? 1. : 0.`
  - O contorno de cada render é escolhido pela comparação dos alphas (`t1.a > t2.a`). A cor de seleção vem de `uSelectionColor`, o fundo de `uBackgroundColor`.
  - `uYprogress >= 1.` troca o contorno pela render shaded.
- **Profundidade em alpha:** `gl_FragColor=vec4(vec3(luminance(uColor)), normalizeRange(distance(vPosition,cameraPosition),0.,20.,0.,1.))`.
- **Revelação do negativo:**
  - `inverted = 1.0 - texel.rgb; filmNegative = mix(inverted, uFilmColor, 0.6)`;
  - mais grão (`fract(sin(dot(vUv, vec2(12.9898,78.233)))*43758.5453)`) e quatro estágios recortados por `step(clamp(progress…), vUv.y)`.
  - É uma "cortina" vertical: negativo → white-balanced → positivo → corrigido.

**Scroll e interação (observado):**
- O window não rola. `#scroll-container` + Lenis, com scrollHeight de 15.823 px no desktop e 13.214 px no mobile.
- Há listeners de wheel non-passive (3).
- Sem pin-spacers: as peças são elementos `fixed` (`#camera-scaler`, `#film-scaler`, `#part-viewer-container`) dirigidos pelo progresso.
- Mouse: só o HUD mudou entre as capturas. O realce por hover descrito no artigo não foi reproduzido no headless.

**CSS motion:** sem `@keyframes`. Easings `cubic-bezier(0.2,0.6,0.35,1)` e `cubic-bezier(0.4,0,0.2,1)`; no JS, `power1.inOut`, `power2.out` e `expo.out`. Um `.sticky`.

**Composição (`35mm/shots/sheet_desktop_all.png`, `follow_mobile_sheet.png`):**
- **Base:** fundo #141414, wireframe branco (Sobel) e acento laranja rgb(191,109,21).
- **Tipografia:** "TIMELESS CRAFT" em B612 Mono Bold a ~152–164 px; corpo em Inter 11 px cinza. HUD técnico (fps, resolução, timer, régua) e badge "W. Site of the Day" com link para awwwards.com/sites/35mm.
- **Sequência:**
  1. hero com a F-1 em wireframe;
  2. vista explodida (pentaprisma, tela de foco, lente em anéis, anel de foco em laranja, close de topo);
  3. rolo de filme em hélice laranja ao lado de uma lista de filmes (Kodak Portra 400, Ilford HP5 Plus, Kodak Ektar 100, Fujifilm Superia X-TRA 400, CineStill 800T);
  4. camadas da emulsão como cartões isométricos coloridos;
  5. revelação negativo → positivo de uma foto.

**Dados brutos:**
#### 35mm — desktop (1440x900)
- HTTP 200 · 34 requests · 2.02 MB transferidos (encodedDataLength CDP, sem cache)
- Por tipo: models 3/766 KB, fonts 3/530 KB, images 23/473 KB, js 2/279 KB, document 1/9 KB, css 1/5 KB, other 1/1 KB
- Hosts: lab.chakibmzn.com×21, (blob/data)×12, static.cloudflareinsights.com×1
- Timings (navigation): TTFB 463 ms · DCL 1045 ms · load 1641 ms · FCP first-paint:948, first-contentful-paint:948 · LCP 948 ms SPAN.block · CLS 0.0054 · long tasks 592 (45208 ms) · JS heap {'usedJSHeapMB': 9.5, 'totalJSHeapMB': 9.5}
- Canvas: 1 1440x900 css 1440x900 dpr 1 pos fixed · contexts pedidos: Counter({'webgl2': 1, '2d': 1}) · shaders compilados 8 (únicos 8)
- WebGL extensions pedidas: EXT_color_buffer_float, WEBGL_clip_cull_distance, OES_texture_float_linear, EXT_color_buffer_half_float, WEBGL_multisampled_render_to_texture, WEBGL_render_shared_exponent, EXT_texture_filter_anisotropic, KHR_parallel_shader_compile
- Context attrs: {"alpha": true, "depth": true, "stencil": false, "antialias": true, "premultipliedAlpha": true, "preserveDrawingBuffer": false, "powerPreference": "default", "failIfMajorPerformanceCaveat": false}
- Listeners (wrap addEventListener): {"wheel:window": 1, "scroll:document": 1, "mousemove:window": 1, "keydown:DIV": 2, "scroll:DIV": 9, "wheel:DIV": 4, "touchmove:DIV": 1, "keydown:window": 1, "keydown:INPUT": 1, "wheel:INPUT": 1} · wheel non-passive: 3
- Scroll: scrollHeight doc 900 · html/body overflow visible/visible · após wheel/touch: window.scrollY=0 · elementos rolados: ['DIV#scroll-container.h-[100dvh] overflow-y-scroll relative lenis scrollTop=1500'] · pin-spacers 0
#### 35mm — mobile (390x844, isMobile, UA iPhone)
- HTTP 200 · 34 requests · 2.02 MB transferidos (encodedDataLength CDP, sem cache)
- Por tipo: models 3/766 KB, fonts 3/530 KB, images 23/473 KB, js 2/279 KB, document 1/9 KB, css 1/5 KB, other 1/1 KB
- Hosts: lab.chakibmzn.com×21, (blob/data)×12, static.cloudflareinsights.com×1
- Timings (navigation): TTFB 370 ms · DCL 1049 ms · load 1329 ms · FCP first-paint:692, first-contentful-paint:692 · LCP 692 ms P.w-full · CLS 0.0112 · long tasks 2 (266 ms) · JS heap {'usedJSHeapMB': 9.5, 'totalJSHeapMB': 9.5}
- Canvas: 1 390x844 css 390x844 dpr 1 pos fixed · contexts pedidos: Counter({'webgl2': 1, '2d': 1}) · shaders compilados 6 (únicos 6)
- Scroll: scrollHeight doc 844 · html/body overflow visible/visible · após wheel/touch: window.scrollY=0 · elementos rolados: [] · pin-spacers 0

**Limitações:**
- O touch sintetizado não rolou o container. As capturas mobile foram feitas com `scrollTop` programático (`follow_m_30/60/90.png`).
- 592 long tasks no desktop = custo do SwiftShader.

---

## 3. VISUALBUSINESS: https://www.vvisual.biz/ (REF-010)
**Frameworks / libs (observado):**
- **Astro:** assets `/_astro/Canvas.astro_astro_type_script_index_0_lang.CAtcVYRk.js` e `/_astro/*.css`. Não há meta generator.
- **Taxi.js** (transições de página via AJAX): o bundle tem `document.querySelector("[data-taxi]")`, o header `"X-Requested-With":"Taxi"` e a mensagem "not registered in Taxi". O clique na 1ª imagem trocou a URL para `/models/elise` e o título para "Elise ⊙ VISUALBUSINESS".
- **Lenis:** classe `lenis` no `DIV.relative.z-[2]` (o container que rola: scrollTop 1500 após o wheel). O bundle contém a easing `Math.min(1,1.001-Math.pow(2,-10*s))`, padrão do Lenis.
- **GSAP 3.12.7:** banner presente, com "Please gsap.registerPlugin(ScrollTrigger)". Tweens com `duration:.8 / 1.2 / 1.4, ease:"expo.out"`. As strings SplitText, Flip e ScrollSmoother aparecem só como nomes no core, sem evidência de uso.
- **WebGL2 próprio, sem three.js:** não há `__THREE__`, e o bundle tem 1 `createProgram`. Atribuir a OGL é **hipótese não confirmada**.
- **Sanity:** 70 imagens de `cdn.sanity.io/images/3lqf87ny/production/…?w=1920&h=2880&q=1&fit=crop&auto=format`, todas com `srcset`, `sizes="(max-width:1024px) 70vw, 100vw"`, `loading=lazy` e `decoding=async`.
- **Vercel:** `server: Vercel`, `x-vercel-cache: HIT`, sem CSP.
- **Crédito do dev no console:** "CC HTTPS://FEDERIC.OOO". O rodapé diz "Website by Federico".

**WebGL e shaders (observado; 4 shaders em `vvisual/shaders/`):**
- **Contexto:** WebGL2 com `alpha:false` e `antialias:false`. Canvas 1440x900 a DPR 1, dentro de um div fixed, z-1, `pointer-events:none`, atrás do conteúdo.
- **Planos sincronizados ao DOM:** `pos.xy*=u_dom.zw; pos.xy+=vec2(u_dom.x+u_slider_x,u_dom.y+u_y);`. Cada `<img>` (`visibility:hidden` no desktop) vira um plano WebGL na mesma posição.
- **Curvatura por velocidade:** `pos.x+=cos(pos.y*1.*MPI)*u_slider_speed*.08;`, com compressão horizontal `1.-abs(u_slider_speed)*.1`.
- **Hover:** zoom radial do UV (`HOVER_SCALE=0.08`, smoothstep na distância) e brilho `color.rgb*1.2*u_a_hover`.
- **Entrada:** `u_a_alpha` faz o plano "crescer" a partir do topo (`pos.y*=.5+u_a_alpha*.5`).
- **Transição fullscreen entre duas texturas:** wipe vertical `mix(img1,img2,step(p.y,u_transition))`, deslocamento ±0.2 e lente bulge `uv*(1.0-0.1*dist*dist)` ponderada por `abs(u_a_velocity)`.
- **object-fit cover no shader:** função `imageuv(uv,size,resolution)`.

**Scroll e interação:**
- `html`/`body` com `overflow:hidden`; a rolagem acontece no div Lenis. Sem sticky efetivo nem pin-spacers.
- O hover de mouse não gerou diff visível no headless.
- Clique → navegação Taxi (sem reload), com página de modelo minimalista (nome, região e país em caixa-alta).

**CSS motion:** nenhum keyframe e nenhum cubic-bezier em CSS. Todo o motion fica em GSAP (`expo.out`, `power1.inOut`) e no shader. `scroll-behavior:none`.

**Composição (`vvisual/shots/layout_debug_imgs_visible.png`, `sheet_mobile_all.png`):**
- **Cores:** fundo rgb(251,251,251), texto rgb(22,22,22), acento vermelho puro rgb(255,0,0) em bordas.
- **Tipografia:** tudo em **Neue Montreal 400 12 px** (woff2 self-hosted, 27 KB), sem headings.
- **Header:** 5 colunas (logo "(⊙VISUALBUSINESS'25)", "© 2025", Work, Models, Contact, ponto).
- **Mosaico assimétrico:** grade de 8 colunas (165 px, gutter ~9 px, margem 28 px). Retratos de 1 coluna em posições alternadas, com células vazias marcadas só por um índice numérico (0–59), num ritmo de "xadrez".
- **Mobile:** 2 colunas, imagens no DOM e numeração.
- **Rodapé:** listas em caixa-alta (CHERISH, LIQUID, BRAND SHOOT…, EUROPE, NORTH AMERICA, AUSTRALIA, INDEX).
- O site diz que o conteúdo é provisório ("TEMPORARY IMAGES FROM DTS").

**Dados brutos:**
#### vvisual — desktop (1440x900)
- HTTP 200 · 79 requests · 940 KB transferidos (encodedDataLength CDP, sem cache)
- Por tipo: images 70/775 KB, js 2/90 KB, fonts 1/27 KB, other 3/25 KB, css 2/12 KB, document 1/11 KB
- Hosts: cdn.sanity.io×70, www.vvisual.biz×9
- Timings (navigation): TTFB 439 ms · DCL 1591 ms · load 3989 ms · FCP first-paint:704, first-contentful-paint:704 · LCP 704 ms LI.md:cols-w-2 · CLS 0.0000 · long tasks 34 (3992 ms) · JS heap {'usedJSHeapMB': 9.5, 'totalJSHeapMB': 9.5}
- Canvas: 1 1440x900 css 1440x900 dpr 1 pos static · contexts pedidos: Counter({'webgl2': 1}) · shaders compilados 74 (únicos 4)
- WebGL extensions pedidas: EXT_color_buffer_float, OES_texture_float_linear, WEBGL_compressed_texture_astc, EXT_texture_compression_bptc, WEBGL_compressed_texture_s3tc, WEBGL_compressed_texture_etc1, WEBGL_compressed_texture_pvrtc, WEBKIT_WEBGL_compressed_texture_pvrtc, EXT_texture_filter_anisotropic
- Context attrs: {"alpha": false, "depth": true, "stencil": false, "antialias": false, "premultipliedAlpha": false, "preserveDrawingBuffer": false, "powerPreference": "default"}
- Listeners (wrap addEventListener): {"wheel:window": 1, "scroll:document": 1, "scroll:DIV": 1, "wheel:DIV": 1, "touchmove:DIV": 1, "keydown:document": 1, "mousemove:document": 1} · wheel non-passive: 1
- Scroll: scrollHeight doc 900 · html/body overflow hidden/hidden · após wheel/touch: window.scrollY=0 · elementos rolados: ['DIV#.relative z-[2] lenis scrollTop=1500'] · pin-spacers 0
#### vvisual — mobile (390x844, isMobile, UA iPhone)
- HTTP 200 · 56 requests · 651 KB transferidos (encodedDataLength CDP, sem cache)
- Por tipo: images 50/510 KB, js 2/90 KB, fonts 1/27 KB, css 2/12 KB, document 1/11 KB
- Hosts: cdn.sanity.io×50, www.vvisual.biz×6
- Timings (navigation): TTFB 341 ms · DCL 1544 ms · load 3265 ms · FCP first-paint:776, first-contentful-paint:776 · LCP 776 ms P.uppercase · CLS 0.0000 · long tasks 13 (2051 ms) · JS heap {'usedJSHeapMB': 9.5, 'totalJSHeapMB': 9.5}
- Canvas: 1 390x844 css 390x844 dpr 1 pos static · contexts pedidos: Counter({'webgl2': 1}) · shaders compilados 74 (únicos 4)
- Scroll: scrollHeight doc 844 · html/body overflow hidden/hidden · após wheel/touch: window.scrollY=0 · elementos rolados: [] · pin-spacers 0

**Limitações:**
- No desktop, o resultado do canvas WebGL não apareceu nas capturas: as imagens ficam ocultas no DOM e são desenhadas no canvas. O layout foi documentado forçando os `<img>` a ficarem visíveis (capture de debug, não é a aparência real).
- O touch sintetizado não rolou o container no mobile.

---

## 4. Analogue aF-1: https://af1.analogueshop.com/ (REF-011)
**Frameworks / libs (observado):**
- **Framer:** `<meta name="generator" content="Framer 0116799">`, `server: Framer/4ef7f18`, header `framer-site-id` e scripts `framerusercontent.com/sites/1wIBEVDiXphpRgdtZNT807/{react,framer,motion,…}.mjs`. Atributos `data-framer-*`. O header `server-timing` cita "ssg-status optimized".
- **React:** fiber em `#main`. **Framer Motion:** `motion.*.mjs` e 2.693 elementos com `transform` inline após o scroll.
- **Spline:**
  - O script `unpkg.com/@splinetool/viewer@1.9.96/build/spline-viewer.js` foi carregado, e o elemento `<spline-viewer url="https://prod.spline.design/hiDCKPRR5vBufg6i/scene.splinecode">` existe.
  - O `window.__THREE__="149"` vem desse bundle.
  - **Porém nenhum canvas e nenhum contexto WebGL foram criados, e o `.splinecode` não foi baixado** nas sessões. O 3D não chegou a rodar aqui.
- **E-commerce:** o CTA "Pre-order now" leva a `analogue-amsterdam.myshopify.com/cart/52129760510288:1?channel=buy_button` (Shopify Buy Button, checkout externo).
- **Trackers:** Hotjar (`hotjar-5254426.js`) e Meta Pixel (`fbevents.js`). Sem CSP.

**Mídia (observado):**
- **Vídeos** (framerusercontent):
  - `assets/kF4qvKU90ezsmAmIL78IIJOOY.mp4`: 1000x1000, 4.03 s, autoplay, muted, playsinline, sem loop, preload auto, poster PNG. É a animação do produto no hero.
  - `assets/rK3UGKpxI4doEF8bUyvVJCw3FdM.mp4`: 1920x1080, 9.93 s, loop, muted, playsinline, autoplay false, preload none na carga inicial.
- **Imagens:** 120 AVIF e 5 WebP no desktop (106 AVIF e 16 WebP no mobile), via `?scale-down-to=` com `srcset`/`sizes` do Framer. Total de imagens: 9 MB.
- **Fontes:** Graphik Medium e ITC Garamond Std Light Narrow (woff2 em framerusercontent). Inter é declarada como fallback do Framer, na maior parte não carregada. Licenças não verificadas: são fontes comerciais.

**Scroll e interação:**
- Scroll nativo do window (`scrollY` acompanha o wheel).
- 14 elementos sticky, que são as seções "pinned" do Framer, sem GSAP. 1 regra de scroll-snap.
- Barra inferior fixa com o nome da seção (Autofocus, Flash, Viewfinder, Lens…) e um botão azul "Pre-order".
- Mouse: nenhum efeito detectado.

**CSS motion:** `cubic-bezier(0.44,0,0.56,1)` (padrão Framer), `ease-out` e `cubic-bezier(0.4,0,1,1)` no JS. 5 `clip-path`, 2 `backdrop-filter`, 36 regras de `will-change`.

**Composição (`af1/shots/contact_desktop.png`, `contact_mobile.png`):**
- Página-keynote longa: 37.9k px no desktop, 29.5k no mobile.
- **Sequência:**
  1. hero: câmera preta com halo azul elétrico #002FFF sobre cinza claro, "Analogue aF-1 / Just Point and Shoot" e captura de e-mail;
  2. seções escuras com rolo de filme ("Greatness, takes time");
  3. "Autofocus" grande sobre retrato vermelho desfocado, mais "LiDAR on a film camera" com partículas;
  4. lente explodida (6 elementos de vidro) sobre azul-acinzentado;
  5. cards de features (flash GN8, reciclagem 0.5–3 s, f/2.8);
  6. cartucho Kodak 200 sobre preto ("From start to finish");
  7. vistas do produto com o card "Pre-order now · €449,99";
  8. foto de grupo "Designed by Analogue".
- **Par tipográfico:** Graphik Medium (sans, tracking negativo, 34–40 px) + ITC Garamond Light Narrow (serifa editorial, 64 px no desktop, 28 px no mobile).
- **Paleta:** branco, cinza rgb(105,105,105), quase-preto rgb(23,23,23), azul rgb(0,47,255), ciano rgb(153,238,255).

**Dados brutos:**
#### af1 — desktop (1440x900)
- HTTP 200 · 163 requests · 12.45 MB transferidos (encodedDataLength CDP, sem cache)
- Por tipo: images 125/9.05 MB, video 4/2.05 MB, js 27/1.22 MB, fonts 2/73 KB, document 2/52 KB, json 3/2 KB
- Hosts: framerusercontent.com×145, app.framerstatic.com×6, events.framer.com×3, framer.com×3, connect.facebook.net×2, af1.analogueshop.com×1, static.hotjar.com×1, unpkg.com×1, api.framer.com×1
- Timings (navigation): TTFB 567 ms · DCL 728 ms · load 2998 ms · FCP first-paint:720, first-contentful-paint:720 · LCP 3216 ms IMG · CLS 0.0052 · long tasks 4 (340 ms) · JS heap {'usedJSHeapMB': 40.1, 'totalJSHeapMB': 51}
- Canvas: 0  · contexts pedidos: Counter() · shaders compilados 0 (únicos 0)
- WebGL extensions pedidas: —
- Listeners (wrap addEventListener): {"keydown:window": 4, "keydown:BODY": 3, "keydown:DIV": 2, "mousemove:DIV": 2, "pointermove:DIV": 2, "scroll:DIV": 1, "touchmove:DIV": 2, "wheel:DIV": 2, "pointermove:window": 1, "scroll:window": 6, "pointermove:CANVAS": 1, "mousemove:BODY": 2, "pointermove:BODY": 2, "scroll:BODY": 1, "touchmove:BODY": 2, "wheel:BODY": 2} · wheel non-passive: None
- Scroll: scrollHeight doc 37918 · html/body overflow visible/visible · após wheel/touch: window.scrollY=1500 · elementos rolados: [] · pin-spacers 0
#### af1 — mobile (390x844, isMobile, UA iPhone)
- HTTP 200 · 167 requests · 11.45 MB transferidos (encodedDataLength CDP, sem cache)
- Por tipo: images 122/5.95 MB, video 5/4.62 MB, js 28/690 KB, fonts 5/159 KB, document 2/52 KB, json 3/2 KB, other 2/1 KB
- Hosts: framerusercontent.com×146, app.framerstatic.com×6, connect.facebook.net×3, events.framer.com×3, framer.com×3, af1.analogueshop.com×1, static.hotjar.com×1, script.hotjar.com×1, vc.hotjar.io×1, www.facebook.com×1, api.framer.com×1
- Timings (navigation): TTFB 421 ms · DCL 576 ms · load 2143 ms · FCP first-paint:504, first-contentful-paint:504 · LCP 860 ms IMG · CLS 0.0382 · long tasks 8 (579 ms) · JS heap {'usedJSHeapMB': 33.5, 'totalJSHeapMB': 54.2}
- Canvas: 0  · contexts pedidos: Counter() · shaders compilados 0 (únicos 0)
- Scroll: scrollHeight doc 29525 · html/body overflow visible/visible · após wheel/touch: window.scrollY=0 · elementos rolados: [] · pin-spacers 0

**Limitações:** o Spline não inicializou no headless (lazy-load ou condição desconhecida). Hotjar desativado para user-agent headless.

---

## 5. IN FRAME (tiiny host): https://gallery-portfolio.tiiny.co/ (REF-025)
**Frameworks / libs (observado):**
- **three.js r160**, vanilla: `window.__THREE__="160"`, com `/assets/three.module.js` de 1.27 MB **não minificado** (`REVISION='160'`).
- **App:** `app.js` (16 KB) faz `import * as THREE from './assets/three.module.js'`. Não usa framework, GSAP nem Lenis.
- **Tiiny Host:** `server: Tiiny Host`, `x-hosted-by: Tiiny Host`, CloudFront/S3 e `cache-control: no-cache, must-revalidate`. Usa Plausible (`analytics.tiiny.net`) e tem um banner "Make this website yours / See the prompt": é um site-demo gerado por prompt. As fotos são do Unsplash, com créditos no `app.js`.
- **Google Fonts:** Newsreader, DM Sans, DM Mono e Oswald.

**Técnica da parede curva (observado, leitura do `app.js` público):**
- **Geometria:**
  - dois cilindros abertos concêntricos, `CylinderGeometry(18,18,6.2,160,1,true)` e `CylinderGeometry(12.2,12.2,6.2,120,1,true)` com `BackSide`;
  - piso/teto `CircleGeometry(18,160)`;
  - `Fog('#fbf5ed',10,46)` e `PerspectiveCamera(56,…)`, com FOV 70 em retrato.
- **Molduras:**
  - 36 molduras na parede externa (`makeFrame(i*STEP,17.98,…)`, `STEP = TAU/36`) e 24 na interna (`(i+.5)*TAU/24`, r = 12.22).
  - Cada moldura = `BoxGeometry` cor madeira (#c7a17a/#e4c9a7) + passe-partout #fffaf3 + plano com a foto + etiqueta em `CanvasTexture` (768x270) + plano de halo transparente. Orientação por `lookAt`.
- **Câmera e navegação:**
  - A câmera anda pelo anel: `camera.position.set(r*cos(th), y, r*sin(th))`, olhando na tangente ± yaw.
  - O wheel no `#gallery` chama `preventDefault()` e muda o ângulo alvo, com snap ao passo; drag por pointer events, setas e teclado.
  - `Raycaster` faz o clique "aproximar" da foto.
- **Render:** `MeshBasicMaterial` (sem iluminação), `setPixelRatio(Math.min(devicePixelRatio||1,2))`, e `prefers-reduced-motion` respeitado.
- **Shaders:** 9 programas únicos, todos internos do three (Basic material + fog).

**CSS motion:** keyframe `rise`; easing `cubic-bezier(.25,.75,.25,1)` no JS; 2 `backdrop-filter`; `scroll-behavior:contain`.

**Composição (`tiiny/shots/sheet_desktop_all.png`, `follow_desktop_sheet.png`):**
- Galeria em perspectiva de corredor curvo, com tons creme e bege e fotos em molduras de madeira.
- **Tipografia:** título "IN FRAME." em Newsreader 500, 151 px, tracking −10.6 px, no canto inferior esquerdo sobre o canvas. Rótulos em DM Mono 11 px com tracking 1 px ("SCROLL OR DRAG TO WANDER / CLICK A PHOTO TO COME CLOSER").
- **UI:** botões pill GALLERY/INDEX, contador "06 / 06" e setas ←/→.
- **INDEX:** troca para uma grade DOM, "Selected work. A closer look.", com 3 cartões.
- **Paleta:** creme #fbf5ed, bege rgb(230,218,206), berinjela rgb(68,53,63), teal rgb(13,106,110).

**Dados brutos:**
#### tiiny — desktop (1440x900)
- HTTP 200 · 18 requests · 3.14 MB transferidos (encodedDataLength CDP, sem cache)
- Por tipo: images 6/1.72 MB, js 4/1.27 MB, fonts 4/134 KB, css 3/16 KB, document 1/7 KB
- Hosts: gallery-portfolio.tiiny.co×12, fonts.gstatic.com×4, analytics.tiiny.net×1, fonts.googleapis.com×1
- Timings (navigation): TTFB 816 ms · DCL 2628 ms · load 4122 ms · FCP first-paint:1760, first-contentful-paint:1760 · LCP 1760 ms H1 · CLS 0.0029 · long tasks 689 (45035 ms) · JS heap {'usedJSHeapMB': 9.5, 'totalJSHeapMB': 12.1}
- Canvas: 1 1440x832 css 1440x832 dpr 1 pos static · contexts pedidos: Counter({'2d': 65, 'webgl2': 1}) · shaders compilados 10 (únicos 9)
- WebGL extensions pedidas: EXT_color_buffer_float, WEBGL_clip_cull_distance, OES_texture_float_linear, EXT_color_buffer_half_float, WEBGL_multisampled_render_to_texture, EXT_texture_filter_anisotropic, KHR_parallel_shader_compile
- Context attrs: {"alpha": true, "depth": true, "stencil": true, "antialias": true, "premultipliedAlpha": true, "preserveDrawingBuffer": false, "powerPreference": "default", "failIfMajorPerformanceCaveat": false}
- Listeners (wrap addEventListener): {"wheel:MAIN": 1, "pointermove:MAIN": 1, "keydown:document": 1} · wheel non-passive: 1
- Scroll: scrollHeight doc 900 · html/body overflow hidden/hidden · após wheel/touch: window.scrollY=0 · elementos rolados: [] · pin-spacers 0
#### tiiny — mobile (390x844, isMobile, UA iPhone)
- HTTP 200 · 18 requests · 3.13 MB transferidos (encodedDataLength CDP, sem cache)
- Por tipo: images 6/1.72 MB, js 4/1.27 MB, fonts 4/128 KB, css 3/16 KB, document 1/7 KB
- Hosts: gallery-portfolio.tiiny.co×12, fonts.gstatic.com×4, analytics.tiiny.net×1, fonts.googleapis.com×1
- Timings (navigation): TTFB 776 ms · DCL 2408 ms · load 3723 ms · FCP first-paint:1728, first-contentful-paint:1728 · LCP 1728 ms H1 · CLS 0.0000 · long tasks 2 (722 ms) · JS heap {'usedJSHeapMB': 9.5, 'totalJSHeapMB': 14.5}
- Canvas: 1 390x776 css 390x776 dpr 1 pos static · contexts pedidos: Counter({'2d': 65, 'webgl2': 1}) · shaders compilados 10 (únicos 9)
- Scroll: scrollHeight doc 844 · html/body overflow hidden/hidden · após wheel/touch: window.scrollY=0 · elementos rolados: [] · pin-spacers 0

**Limitações:** o clique no centro não acertou nenhuma moldura, então o modo foco não foi capturado. 689 long tasks no desktop = SwiftShader.

---

## Domain search for unidentified references
WebSearch em modo standard, uma ou duas queries por referência. Nenhum domínio foi chutado.

| Ref | Nome | Query(s) | Melhor candidato | Evidência | Confiança |
|---|---|---|---|---|---|
| REF-001 | Tidewell ("Tides in Motion") | `"Tidewell" "Tides in Motion" website`; `"Tidewell" coastal motion studio Higgsfield` | não encontrado | só sites de marés e páginas do Higgsfield | — |
| REF-002 | Mainframe / A.R.I.A | `"Adaptive Response Interface Agent" ARIA Mainframe website` | não encontrado | só resultados sobre IA em mainframe e um paper ARIA não relacionado | — |
| REF-004 | Aperture Row (Berlim) | `"Aperture Row" vintage camera shop Berlin website` | não encontrado | só lojas reais de Berlim (Aperture Film Lab, click & surr, Leica) | — |
| REF-005 | Blip (TV retrô) | `"Blip" retro TV website wordmark red orange landing page` | não encontrado | só blip.tv (extinto em 2015) | — |
| REF-006 | Kron | `"Kron" photographer portfolio website awwwards` | não encontrado | — | — |
| REF-007 | Aster | — | não pesquisado (termo genérico sem copy; limite de tempo) | — | — |
| REF-012 | VISUALS (@eey_serh?) | `"One eye. Every room" photographer "The Archive" VISUALS` | não encontrado | — | — |
| REF-013 | Snapa (@kryntixstudio) | `kryntixstudio Snapa camera website` | não encontrado | snapaslabs.nuxt.dev é um estúdio de branding sem vínculo comprovado | — |
| REF-014 | Lucid One (@polanaeem.tech) | `"Lucid One" camera website concept polanaeem` | não encontrado | o "Lucid ONE" na Contra é landing de headset VR, não de câmera | — |
| REF-015 | OPTIVRA (@apexdigital.js) | `"OPTIVRA" apexdigital website camera` | não encontrado | — | — |
| REF-016 | Aperture 16↔0.95 (@michonmotion) | `michonmotion aperture "0.95" website animation` | não encontrado | — | — |
| REF-018 | Fotografia Autoral (@matheusnaweb) | `matheusnaweb "Fotografia Autoral" NEBLINA ROSTOS NEON` | não encontrado | — | — |
| REF-019/020/021 | Lumora | `"Lumora" camera "The Decisive Moment" website`; `"Lumora Engine" camera website` | não encontrado (candidato fraco: template Framer "Lumora – Photography Studio", framer.com/marketplace/templates/lumora/) | o nome coincide, mas é template de estúdio de foto, não de produto câmera, e nada o liga aos handles | baixa (não auditado) |
| REF-022 | Grain Theory | `"Grain Theory" "Life looks better on film" website` | não encontrado | — | — |
| REF-023 | Canon 5D IV concept (@light.tech_) | — | não pesquisado (sem copy distintivo) | — | — |
| REF-024 | SAYOOJ / SAMADHANAM (@evren.labs) | `"SAYOOJ" cinematic portfolio "SAMADHANAM"` | não encontrado | há um perfil Twine "Sayooj S. Nair" (cinematógrafo), sem SAMADHANAM nem site | — |
| REF-026 | Cars, brands and people (@_averaks_) | `"Cars, brands and people" "Shot on film" photographer website` | não encontrado | — | — |
| REF-027 | Wedding film strip (@fluxaiagency.c0m) | — | não pesquisado (sem copy distintivo) | — | — |
| REF-028 | Capture / Moments (@uiuxzaid) | — | não pesquisado (termos genéricos) | — | — |

Interpretação, como hipótese: quase todas parecem conceitos de Instagram (motion e UI) sem site público. Nenhum candidato teve confiança suficiente para uma auditoria leve.

---

## Comparativo rápido (desktop, cache frio)
| Site | Stack (observado) | Requests | Transferido | 3D/WebGL | Scroll |
|---|---|---|---|---|---|
| kinoria | three r185 + módulos próprios, KTX2/Basis, Cloudflare | 443 | 21.9 MB | WebGL2, ~109 shaders (DOF, bloom, halação, grão, fluido, SSS) + sequências WebP baked | virtual (wheel/touch → timeline), overflow hidden |
| 35mm | Astro 6.0.4, three r168, GSAP 3.11 + ScrollTrigger, Lenis 1.1.13 | 34 | 2.0 MB | WebGL2, Sobel + vertex helix + depth-in-alpha | Lenis em container |
| vvisual | Astro, GSAP 3.12.7, Lenis, Taxi.js, WebGL2 custom, Sanity, Vercel | 79 | 0.94 MB | planos DOM→WebGL com curvatura por velocidade e wipe | Lenis em container |
| af1 | Framer (React + Framer Motion), Spline viewer carregado mas inativo, Shopify | 163 | 12.4 MB | nenhum contexto criado | nativo + sticky |
| tiiny | three r160 vanilla, Tiiny Host | 18 | 3.1 MB | cilindros concêntricos + MeshBasic + fog | wheel → ângulo da câmera |

## Artefatos brutos (fora do repositório)
Os itens abaixo ficaram no scratchpad da sessão de 2026-12-14 e não foram versionados:
- `<site>/desktop.json` e `mobile.json`: requests, headers, DOM, scroll e assinaturas.
- `<site>/shaders/*.glsl`: material de terceiros, somente estudo.
- Screenshots e folhas de contato.
- Scripts de coleta.

Para reproduzir: rode Playwright com CDP e as mesmas instrumentações descritas em "Método e limites". Só em sessão autorizada, sem burlar rate limit, autenticação ou anti-bot.
