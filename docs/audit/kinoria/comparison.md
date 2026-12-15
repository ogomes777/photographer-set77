# OPERAÇÃO KINORIA: comparação referência × implementação

Validação **por estados e transições**, não pixel a pixel (PROMPT_CLAUDE do add-on: "não copiar pixel a pixel o site original").
- Evidência da referência: pranchas locais `addons/kinoria/captures/sheet_*.jpg` e sessão `walk` (não publicadas).
- Evidência nossa: `docs/evidence/kinoria/{desk,mob}-*.jpg`, só a nossa UI.

| Cap. | Referência (o que faz) | PHOTOGRAPHER SET (o que fazemos) | Estado |
|---|---|---|---|
| C1 | Loader dentro da ocular (HUD com %, f/, 1/), recuo pela ocular até a mesa | **Abertura pelo visor** (`features/intro/IntroEyepiece.tsx`): ocular redonda com bokeh procedural, HUD de régua próprio e % **real** (fontes, chunk da lente, `load`). Ao terminar, o furo da ocular cresce além dos cantos e entrega ao filme óptico (cap. 01). Uma vez por sessão, nunca bloqueia (pointer-events none, teto 2,6 s), fora em reduced motion e em links com `#`. Também: loader diegético do ritual. | **Feito e testado** (`chapters.spec.ts`). Ocular 3D com contexto próprio não reproduzida. |
| C2 | Cópia vira objeto; palavras grandes contadas ("N DECISIONS") | **Manifesto** (`features/statement`): a placa que fecha o cap. 01 vira uma cópia com borda, encolhe e inclina; palavras grandes embaralham de uma linha do manifesto à seguinte (`scrambleText`, determinístico e reversível), com vazamento de luz na troca. Texto completo num `h2` para leitores de tela. | **Feito e testado** (ida e volta dão o mesmo texto) |
| C3 | Câmera 3D, lista de detalhes, mão escaneada | Coberto pelo cap. 02 aprovado (lente explodida com callouts reais) | Mantido. Não duplicado. |
| C4 | Escolha do rolo (latas), "THIS ROLL IS FOUR SHOTS" | Cartão "Este rolo tem quatro quadros." + **Carregar o filme** | Feito sem latas 3D |
| C5 | Visor circular funcional: enquadrar, trocar cena, contador, "ROLL DONE" | Visor circular com anel e colchete de foco que acende em foco. Enquadra por ponteiro, arrasto e setas; foco e abertura por sliders e teclas; troca entre 4 cenas; dispara com Espaço/Enter/botão; obturador trava no fim do rolo | **Feito e testado** (E2E desktop + toque mobile) |
| C6 | Quatro papéis revelam aos poucos sob luz de segurança | Quatro cópias revelam com atraso escalonado (curva de densidade), luz vermelha, % de revelação. A imagem revelada é a capturada. | **Feito e testado** |
| C7 | Parede de milhares de fotos convergindo num panorama curvo; 4 pontos; desintegração | **A parede** (`features/wall`): `InstancedMesh` de 336 ladrilhos (24×14; 14×9 no mobile), poses inteiras no vertex shader, atlas 2×2 das **cenas de laboratório próprias**. Espalhados → panorama côncavo → quatro cenas com virada por ladrilho → desintegração. Pontos e legenda da cena. Arco espacial dos quadros do visitante continua no ritual. **Sem acervo coletivo nem contagem inventada.** | **Feito e testado.** Renderizador por software: grade estática (tier lite, R-KIN-2) |
| C8 | Mesa com as cópias, créditos, logotipo gigante, latas caindo com física | **Créditos** (`features/closing`): créditos reais (Pedro Masson, SET77 Labs, cenas por código, fontes OFL), logotipo PHOTOGRAPHER SET medido para ocupar a largura exata, latas de filme **desenhadas por nós** caindo com física 2D própria (`canisters.ts`), empurráveis pelo cursor/toque; parado em reduced motion. Fechamento do ritual com CTAs reais continua. | **Feito e testado** |

## Diferenças deliberadas
1. **Nenhum asset, código, som, fonte ou texto da Kinoria** (ver `asset-rights.csv`).
2. **Cenas de laboratório procedurais**, rotuladas, no lugar das cenas fotográficas da referência. Faltam fotos próprias de Pedro.
3. **Scroll nativo.** A referência usa timeline virtual (`scrollY` sempre 0). Aqui o ritual é uma seção em fluxo, com controles próprios e "Pular o ritual". Requisito do projeto: navegação livre, teclado e reduced motion.
4. **Sem áudio** neste slice.
5. **Ordem da página.** Estrutura da referência (abertura → manifesto → ritual → parede → créditos), com o comercial (trabalhos, história, fotógrafo, registro, orçamento) entre a parede e os créditos. A trilha de capítulos à direita é nossa (links reais, `aria-current`).
6. **3D completo** (câmera GLB, mão escaneada, ocular WebGL) **não** reproduzido. Exige modelo próprio fotorrealista (Blender) ou filmagem macro própria. Ver o pedido ao operador no `LOGBOOK`.
