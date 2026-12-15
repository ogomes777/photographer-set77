# OPERAÇÃO KINORIA: desempenho

**Limite do ambiente:** container sem GPU. Chromium headless com ANGLE/SwiftShader (GPU emulada na CPU). Nada aqui é FPS de aparelho real, e nenhuma medição de FPS é afirmada (DEVTOOLS_PROTOCOL: "Métrica de vídeo gravado não prova FPS real"). Seguimos o método do SimFly v28 (`scripts/qa-cpu.mjs`): medimos custo de CPU e long tasks, não FPS.

## 1. Referência (kinoria.studio), medida em 15/12/2026
| Métrica | Valor | Leitura |
|---|---|---|
| Requisições na carga + intro | 337 (336 com 200, 1 com 204) | [O] |
| Volume declarado | ~24,8 MB: GLB 7,37 MB, KTX2 4,87 MB, WebP do hero 7,77 MB, áudio 2,26 MB | [O] |
| DOMContentLoaded / load | 576 / 641 ms | [O] |
| First Contentful Paint | 38,5 s | **SwiftShader**: o primeiro desenho espera os shaders. Não representa GPU real. |
| rAF | ~0,2/s por ~450 s, depois 20–37/s | idem. Logs "[flow] scene warmed in 1236 ms, programs 4 -> 20" mostram compilação de ~28 programas antes de exibir. |
| Heap JS / nós DOM em regime | 12 MB / 1388 | [O] |
| Canvas principal | WebGL2 2000×1250 para 1440×900 (DPR efetivo ≈1,39), `antialias:false` | [O] |

## 2. Ritual do PHOTOGRAPHER SET (este slice)
### Bundle (`npm run build`, 15/12/2026)
| Chunk | min | gzip | Carregamento |
|---|---|---|---|
| `RitualStage-*.js` | 25,23 KB | 8,28 KB | **lazy**: só quando a seção chega a 600 px do viewport (`IntersectionObserver`) |
| Seção (título, copy, rótulo) | no chunk principal | — | sem custo extra perceptível |
| Assets de rede do ritual | **0 bytes** | — | cenas procedurais pintadas em runtime; nenhum GLB, textura, áudio ou fonte nova |

O E2E confirma **zero requisições** durante o ritual inteiro (`tests/e2e/ritual.spec.ts`).

### Long tasks (`var/rit/perf.mjs`, PerformanceObserver `longtask`, SwiftShader)
| Trecho | Desktop 1440×900 | Mobile (Pixel 7 emulado) |
|---|---|---|
| Rolar até a seção → cartão do rolo pronto | 4,4 s; 7 long tasks, total 4050 ms, máx 1908 ms | 0,8 s; 4 long tasks, total 343 ms, máx 109 ms |
| Carregar o filme → visor | 0 long tasks | 0 |
| 20 entradas de enquadramento + foco | 0 long tasks | 0 |
| 4 disparos (ida e volta tecla → contador) | 48 / 40 / 39 / 44 ms; 0 long tasks | 40 / 44 / 31 / 39 ms; 0 |
| Revelação (4,2 s) → arquivo | 0 long tasks | 0 |

**Leitura honesta.** No desktop, o trecho "rolar → pronto" inclui o capítulo 01–03 em WebGL, renderizado por SwiftShader enquanto a página rola, além da pintura das 4 placas (1800×1125 com grão). Esta medição não separa as duas fontes. No mobile (tier sem a mesma carga WebGL) o total foi 343 ms. Durante a interação, nenhuma long task.

### Decisões de desempenho tomadas a partir da medição
1. **Óptica no compositor.** O desfoque e a exposição do visor eram aplicados com `ctx.filter` a cada quadro. Agora o canvas guarda só o recorte nítido, redesenhado apenas quando o enquadramento ou a cena mudam, e o foco e a abertura viram `filter: blur() brightness()` em CSS. A captura usa a mesma função e os mesmos números, e o E2E compara o que a tela mostra com a cópia: diferença média abaixo de 12/255 numa coroa do círculo.
2. **Canvases com leitura de pixels ficam na CPU** (`willReadFrequently`): o grão das placas usa `getImageData` e a cópia usa `toDataURL`. Evita o "GPU stall due to ReadPixels" que a referência registra no console.
3. **Loop ocioso.** O rAF do visor e do arco para quando o amortecimento assenta. Com reduced motion não há animação nenhuma.
4. Sem novas dependências.

## 3. Riscos e lacunas
- **R-KIN-1 (aberto):** sob Playwright + SwiftShader, depois do fluxo completo do ritual, um *novo contexto* no mesmo processo de navegador travou antes do primeiro paint (teste de SEO seguinte; captura mobile do `shots.mjs`). Com `--disable-gpu` continua. Um script mínimo com as mesmas etapas (N=0..6) **não** reproduz. Na mesma aba todos os fluxos completam. Mitigação no teste: o fluxo completo roda num navegador próprio. **Pendente:** reproduzir em GPU real e em aparelhos (Fase 4).
- **R-KIN-2 (mitigado):** sob SwiftShader, depois de um quadro pesado da lente (fim do cap. 01), **criar outro contexto WebGL** congelou os quadros por ~4 s (`requestAnimationFrame` sem resposta, `evaluate` respondendo: o compositor parou, não a thread principal); capturas de tela expiravam. Reproduzido com `var/reb/dbg4.mjs filme:0.98,parede:0.02`; descendo sem captura, não ocorre. Decisão (padrão SimFly v28): `src/shared/ui/gpuTier.ts` lê o nome do renderizador **do contexto que a lente já tem** (uma sonda seria um contexto novo, e foi ela que travou na primeira tentativa) e, em rasterizador por software (SwiftShader, llvmpipe, Basic Render), a parede mostra a grade estática. `?quality=high|lite` força o tier; o E2E cobre os dois caminhos. Nome vazio (contexto perdido) não conta como "hardware": sem essa regra o teste falhou 1 em 4.
- **R-KIN-3 (mitigado):** no E2E completo, depois do teste do manifesto (página com a lente em SwiftShader), a parede da página seguinte nunca carregava: instrumentado, o `IntersectionObserver` entregou só a notificação inicial (`false`) e ficou mudo com a seção em tela (`top` −1440 px), enquanto `requestAnimationFrame` e timers seguiam normais. Reprodução mínima: `chapters.spec.ts:47` seguido de `:61` (falha 3 de 3); cada um isolado passa. Correção: `src/shared/ui/observeNear.ts` combina IO com uma checagem de geometria no `scroll`/`resize` (um `getBoundingClientRect` por evento, callback só quando muda); manifesto, câmera, ritual e parede usam o helper. Depois: 28/28 em duas execuções completas seguidas. Também: a sonda `webglAvailable()` passa a ser feita uma vez por página e libera o contexto; tier indeterminado (sem contexto ou sem nome) conta como lite até um contexto real provar hardware. Em GPU real: não verificado.
- Câmera 3D (cap. 05): GLB de 3,21 MB (texturas difusas 2k, normal e ORM 1k, JPEG q84) carregado só a ~1200 px do capítulo e só fora do tier lite; pôster WebP de 59 KB nos demais casos. Chunk `CameraScene` pequeno (o three.js já é compartilhado com a lente). DPR limitado a 1,75; loop parado quando o scroll assenta e fora da tela. FPS em aparelho: não medido.
- Parede em GPU: 1 draw call, nenhum trabalho por ladrilho na CPU por quadro (todas as poses no shader), loop parado quando o scroll assenta. Custo real em aparelho: não medido.
- Bundle: manifesto, abertura, trilha e créditos entram no chunk principal (370,4 KB, 117,7 KB gzip, medido no build deste commit); a parede é um chunk lazy de 4,4 KB (1,95 KB gzip) e as cenas um chunk de 7,3 KB, carregados só perto do capítulo.
- FPS, INP e custo de GPU reais: só em aparelhos físicos (desktop com GPU integrada, Android de entrada, iPhone). Não medidos.
- Placas a 1800×1125: em memória ficam ~8 MB de bitmap (4 × 1800×1125×4 B) enquanto a seção está montada. Pode ser reduzido no mobile se a medição em aparelho pedir.
