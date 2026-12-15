# OPERAÇÃO KINORIA: blueprints de animação

Fonte primária: `addons/kinoria/evidence/reference.mp4` (REF-008, 832×464, 30 fps, 101,05 s). Foi estudada quadro a quadro a 1 fps em 5 pranchas anotadas (`addons/kinoria/captures/sheet_*.jpg`, não versionadas) e cruzada com a métrica de diferença por quadro (`captures/frames/metrics.csv`).

**Cortes detectados** (diferença > mediana + 8·MAD, limiar 23,63): 3,03 · 32,19 · 40,89 · 41,49 · 43,49 · 47,99 · 61,12 · 61,79 · 70,02 · 70,72 · 89,78 · 90,55 · 92,12 s.
**Vales escuros de luma**: ~30–34 s, ~52 s, ~62–68 s e ~80–86 s.

Os timestamps são da gravação (o operador rola no próprio ritmo), não da duração das animações originais. A gravação é um monitor filmado por celular: inclinações do quadro entre 20 e 22 s e reflexos vêm da mão do operador, não do site.

Legenda: **Início** é o primeiro quadro em que a mudança aparece; **Pico** é o ponto de maior mudança visual; **Fim** é o assentamento.

---

## C1 · 0–12 s · Mesa, ocular e retorno ("establishing shot")
| | Observado |
|---|---|
| Início | 0 s: câmera prateada sobre mesa de madeira escura, cópias em papel com borda branca, pinça e lupa. Wordmark monumental em branco sobreposto à câmera, coluna de copy à direita, fita amarela no canto. |
| Corte 3,03 s | Mudança para o **interior do visor**: bokeh quente, cantos de enquadramento, colchete de foco central, escala de fotômetro e leitura f/1/60 em vermelho. É o mesmo HUD do loader da sessão ao vivo (`audit.md` §2). |
| Pico 5–6 s | **Recuo pela ocular**: as bordas desfocadas do barril se abrem num retângulo arredondado, a imagem dentro já é a mesa e o HUD encolhe junto. |
| Fim 7–10 s | Mesa inteira, título e copy entram de novo, sem salto de enquadramento. |
| Motivo narrativo | O visitante começa *dentro* da câmera. A primeira imagem é o que o fotógrafo vê. A marca só aparece depois que o olho "sai" do visor. |
| Mecanismo provável | Máscara de recorte animada (o retângulo da ocular cresce até o viewport) sobre uma sequência pré-renderizada (`hero/bake`, 147 quadros) e um contexto WebGL próprio da ocular, liberado depois ("[intro] the eyepiece's context given back") [I]. |
| **Nossa implementação** | `RitualLoader`: HUD diegético desenhado em DOM/SVG (cantos, colchete, escala, f/ e 1/ do *nosso* visor e % **real** da preparação das cenas). Saída por `clip-path: inset(... round r)` de um retângulo de ocular até o quadro inteiro, com `damp`. Reduzido: troca direta, sem animação. |

## C2 · 11–32 s · A cópia vira palavra ("statement")
| | Observado |
|---|---|
| Início 11 s | Uma moldura creme (borda de cópia fotográfica) aparece em volta do quadro inteiro: a cena vira uma *cópia*. |
| Pico 12–15 s | A cópia encolhe para o centro e inclina levemente. Atrás dela, palavras gigantes ("E…S", "UM EXPOSIÇÕES") em branco com glow. |
| Desenvolvimento 16–31 s | Contador por extenso trocando (TWENTY-TWO → TRINTA → DEZENOVE → TRÊS → TRINTA E SEIS) com "DECISÕES" ou "EXPOSIÇÕES", "ONE AT A TIME · NO RETRIES" e parágrafo menor. Vazamento de luz vermelha/laranja ao fundo e câmera fantasma atrás do texto (23–27 s). |
| Fim 32,19 s | Corte para a câmera flutuando com o texto em rastro (motion blur empilhado). |
| Motivo | Transformar a imagem em objeto físico (a cópia) e explicar a regra do jogo, **poucas exposições**, antes de deixar o visitante fotografar. |
| Mecanismo provável | Texto quebrado em `<i>` por letra (233 `<i>` no DOM) com troca por scramble. Fundo WebGL com luz. Nada disso exige vídeo [I]. |
| **Nossa implementação** | A regra vira copy própria no cartão de abertura do ritual: "Este rolo tem quatro quadros." O contador de quadros restantes fica no HUD (●●●○). Não reproduzimos o contador por extenso nem a frase da referência. |

## C3 · 32–43 s · Detalhes do objeto
| | Observado |
|---|---|
| Início 32,19 s | Câmera 3D centralizada girando devagar. Linhas de texto descem empilhadas com rastro. |
| Desenvolvimento 34–39 s | Card retangular com close da objetiva à esquerda, câmera à direita e uma lista vertical rolante com o item ativo em destaque. |
| 40–41 s | Imagem embutida dentro da frase ("Só [janela] Tanto assim"). Cortes em 40,89 e 41,49 s para uma pilha de cópias num quarto vermelho. |
| Fim 42–43 s | Câmera na **mão escaneada** (`loop_hand_scan_ktx2.glb`). Corte 43,49 s com estouro de luz branca radial. |
| Motivo | Prova de objeto: o visitante entende que é uma ferramenta manual antes de usá-la. |
| **Nossa implementação** | Já coberto pelo capítulo 02 aprovado (lente explodida com callouts reais de grupo frontal, diafragma de 9 lâminas e grupo traseiro). **Não duplicamos.** O estouro de luz vira o flash de disparo do ritual (C5). |

## C4 · 43–49 s · Escolha do rolo
| | Observado |
|---|---|
| Início 43,5 s | Saída do flash para uma mesa escura com latas de filme e a câmera à direita. Uma foto de floresta num quadro no alto. |
| Pico 44–45 s | "THIS ROLL IS FOUR SHOTS" e "CHOOSE YOUR ROLL". Sons `tin_hover_*`, `tin_select`, `leader_pull` [O: nomes]. |
| Fim 46–49 s | A câmera, vista de trás, avança no escuro até a ocular. Corte 47,99 s para o anel do visor. |
| Motivo | Compromisso: o visitante *escolhe* começar, e o limite de quadros vira parte do ritual. |
| **Nossa implementação** | Estado `load` de `FilmRitual`: cartão "Carregar o filme" (botão real, focável). O avanço até a ocular é um zoom de escala na moldura do visor com `damp`. Reduzido: sem zoom. |

## C5 · 48–61 s · O visor funcional (núcleo)
| | Observado |
|---|---|
| Início 48 s | Anel circular em latão/laranja no centro e um painel à direita ("SHOT 01", metadados). |
| 49–51 s | Colchetes de foco. Painel de instrução com ícone de mouse ("How to use"). Texto "EVERYONE SEES THIS SCENE. YOU FRAME IT." Contador inferior "LEFT ○○○○". |
| 52–58 s | O operador troca de cena (floresta → metrô azul → estação "& Brooklyn via 53 St") e reenquadra. A cena se move dentro do círculo, ou seja, o visor é uma janela sobre uma imagem maior. |
| 58 s | "ROLL DONE ●●●●", "NEW ROLL". |
| Fim 59–61 s | O anel volta e o quadro aproxima o corpo da câmera (alavanca de avanço). Corte 61,12 s. |
| Motivo | **Participação**: a mesma cena para todos, enquadramento autoral de cada um. É o argumento comercial de um fotógrafo: o valor está no recorte. |
| Mecanismo provável | Máscara circular sobre uma placa grande. Leitura de pixels (o aviso "ReadPixels" [O]) para captura ou foco. Sons `shutter_*` e `advance_*` [I]. |
| **Nossa implementação** | `RitualViewfinder`: máscara circular (CSS `clip-path: circle()`) sobre uma placa de cena 1,6× maior que a janela. **Enquadrar:** mover o ponteiro, arrastar no toque ou usar as setas (passo de 4%). **Foco:** roda do mouse, teclas `+`/`−` ou slider (blur proporcional ao erro de foco × abertura). **Abertura:** slider f/1.4–f/16 (profundidade de campo e exposição). **Trocar cena:** `[`/`]` ou botões. **Disparar:** Espaço, Enter ou o botão obturador. A captura recorta **exatamente** o que está no círculo (mesma transformação e mesmo blur) num `<canvas>` em memória. Não há upload, rede nem câmera do dispositivo. |

## C6 · 61–71 s · Revelação ("quatro minutos no escuro")
| | Observado |
|---|---|
| Início 61,12 s | Fundo escuro, "FOUR MINUTES IN THE DARK.", cópias voando para o lugar. |
| Desenvolvimento 62–69 s | Quatro papéis creme vazios. A imagem surge **gradualmente** em cada papel, em tempos diferentes, sob luz âmbar de lâmpada (safelight) no alto à esquerda. A frase "THE OTHER 36 ARE OUT THERE" conta 36 → 35 → 34 → 32. Vale escuro de luma 62–68 s [O]. |
| Fim 70,02 s | Corte para close da lata do filme (código DX). |
| Motivo | **Espera como recompensa**: o tempo do escuro devolve o valor perdido no digital. |
| Mecanismo provável | Blend de exposição por papel com textura. Sons `water_touch_*`, `swim_in`, `dry_tick` e o "líquido viscoso" citado pelo souhonzan [D] indicam simulação de banho [I]. |
| **Nossa implementação** | `RitualDarkroom`: estado `developing` com `developMs` (padrão 4000 ms, desenvolvido no `tick`). Cada papel revela com atraso escalonado: curva de densidade (`filter: brightness/contrast/sepia`) + opacidade, sob luz de segurança vermelha. A imagem revelada é **a mesma** capturada (critério do add-on). Reduzido: revelação imediata com texto de estado. |

## C7 · 71–91 s · Arquivo espacial
| | Observado |
|---|---|
| Início 70,72 s | Parede curva de milhares de miniaturas em perspectiva, com título "10,026 PHOTOGRAPHS". |
| 74–75 s | As quatro fotos do visitante são destacadas com contorno dentro da parede: "FOUR SCENES, EVERYONE'S PHOTOS". |
| Pico 77–86 s | As miniaturas convergem num **panorama curvo** (cilindro) da cena da floresta, com paginador de 4 pontos. Troca para a cena noturna da cidade (87–88 s). |
| Fim 89,78–90,55 s | Os ladrilhos se desintegram em fragmentos voando. Escuro em 91 s. |
| Motivo | O quadro individual entra num acervo coletivo: pertencimento e escala. |
| Restrição nossa | **Não temos acervo coletivo** e não inventamos números ("10.026") nem fotos de terceiros. O arquivo mostra só os quadros do visitante (em memória) e, separado, o portfólio real de Pedro no capítulo 04. |
| **Nossa implementação** | `RitualArchive`: galeria espacial em CSS 3D, cards em arco `x = R·sin θ`, `z = R·cos θ − R`, com `rotateY(θ)`. Selecionar com ←/→, clique ou arrasto. O detalhe abre num `<dialog>` (padrão GOJET `CityCollection`: ←/→, `aria-live` "n / 4", Escape). Ao fechar, volta ao mesmo índice com foco no card. Reduzido: grade plana. |

## C8 · 91–101 s · Fechamento na mesa
| | Observado |
|---|---|
| Início 92,12 s | Vista de cima da mesa: bandeja de luz com quatro cópias contornadas. |
| Fim 94–99 s | Rodapé com créditos, wordmark gigante e latas/câmeras caindo com física. "AVAILABLE FOR SELECTED PROJECTS". |
| Motivo | Fechamento circular: volta à mesa do início, agora com as *suas* cópias, e oferta de trabalho. |
| **Nossa implementação** | Cartão final do ritual com as quatro cópias em miniatura e três saídas reais: **Ver trabalhos** (`#arquivo`), **Solicitar orçamento** (`#orcamento`) e **Resgatar minhas fotos** (`/resgatar`, fluxo privado com autorização no servidor, independente do ritual). Mais **Novo rolo** (`reset`). Sem física decorativa. |

---

## Motor (porta TS de `addons/kinoria/engine/ritual.mjs`)
- `FilmRitual`: `load → viewfinder → exposed → developing → archive`. Capacidade padrão 4 (decisão de produto, não regra verificada da referência). IDs únicos, obturador travado quando o rolo acaba, revelação por tempo. Arquivo: `src/features/ritual/ritual.ts`. Testes: `tests/unit/ritual.test.ts` (inclui os 5 casos do add-on).
- `phaseProgress(p, a, b)`: smoothstep de faixa; lança erro se `b <= a`.
- Amortecimento: o `damp(current, target, dt, rate)` do add-on equivale ao nosso `damp(current, target, dtMs, tau)` com `tau = 1000/rate`. Mantemos o nosso (`src/shared/motion/motion.ts`) para não duplicar primitivas.
- **Estados de captura são irreversíveis. A navegação na página continua livre:** o ritual não sequestra o scroll (seção em fluxo, controles próprios) e tem link "Pular o ritual".
- Separação comercial: o ritual não lê sessão, não chama API e não concede acesso. Galeria privada, QR e passkey continuam em `/resgatar` e `/minhas-fotos`, autorizados pelo servidor.

## Critérios de aceite (verificados em `tests/e2e/ritual.spec.ts`)
1. O loader mostra progresso real e sai para o cartão do rolo.
2. Quatro disparos por teclado (Espaço/Enter) e por toque, depois o obturador trava (`aria-disabled`).
3. A captura é igual ao recorte do visor (verificado por comparação de pixels em teste).
4. A revelação termina com as mesmas quatro imagens.
5. Arquivo: ←/→ muda o índice; abrir e fechar o detalhe preserva índice e foco.
6. CTAs reais apontam para `#arquivo`, `#orcamento` e `/resgatar`.
7. Nenhuma requisição de rede e nenhum `getUserMedia` durante o ritual.
8. `prefers-reduced-motion`: o fluxo completo funciona sem animação.
9. Mobile 390×844: sem scroll horizontal, controles ≥ 44 px.

## Reconstrução da landing na estrutura da referência (2026-12-15)
Pedido do usuário: "Rebuild with own assets". Código, textos e imagens próprios; a referência só deu a estrutura e o ritmo.

| Cap. | Implementação | Linha do tempo (pura e testada) | Aceite |
|---|---|---|---|
| C1 abertura | `IntroEyepiece`: % = fração de 3 sinais reais; mínimo 0,9 s, teto 2,6 s; recuo 1,1 s (ease in-out cúbico) com o furo escalando ×8,5 | tempo, não scroll (uma vez por sessão) | some sozinha; `aria-hidden`; não intercepta cliques; ausente em reduced motion e em `#hash` |
| C2 manifesto | `StatementChapter`, seção de 300svh com palco fixo | `phraseAt(frases, p)`: segura cada frase, embaralha entre vizinhas; cópia: `range(p, .02, .2)` vira impressão | mesmo `p` = mesmo texto (ida e volta) |
| C7 parede | `WallChapter` + `WallScene` (420svh) | `wallState(p)`: monta 0–0,24 · cenas 0,24–0,84 (cada uma segura 60% do trecho) · desintegra 0,86–1 | 4 cenas na ordem, monotônico, cada cena legível |
| C8 créditos | `ClosingChapter`: `spawn/step/nudge` com passo fixo de 1/120 s | física determinística por semente | assenta dentro do palco; logotipo cabe na largura; axe limpo |
