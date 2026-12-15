# OPERAÇÃO KINORIA: comparação referência × implementação

Validação **por estados e transições**, não pixel a pixel (PROMPT_CLAUDE do add-on: "não copiar pixel a pixel o site original").
- Evidência da referência: pranchas locais `addons/kinoria/captures/sheet_*.jpg` e sessão `walk` (não publicadas).
- Evidência nossa: `docs/evidence/kinoria/{desk,mob}-*.jpg`, só a nossa UI.

| Cap. | Referência (o que faz) | PHOTOGRAPHER SET (o que fazemos) | Estado |
|---|---|---|---|
| C1 | Loader dentro da ocular (HUD com %, f/, 1/), recuo pela ocular até a mesa | Loader diegético com o HUD do *nosso* visor e % **real** da preparação das cenas. O cartão do rolo abre de uma janela de ocular (`clip-path`). A mesa de abertura do site continua sendo o filme óptico aprovado (cap. 01–03). | Feito (mecanismo). A ocular 3D com contexto próprio não foi reproduzida. |
| C2 | Cópia vira palavra; contador por extenso "N DECISIONS" | A regra "quatro quadros" no cartão do rolo e nos pontos do HUD. Sem contador por extenso. | Feito, com outra expressão |
| C3 | Câmera 3D, lista de detalhes, mão escaneada | Coberto pelo cap. 02 aprovado (lente explodida com callouts reais) | Mantido. Não duplicado. |
| C4 | Escolha do rolo (latas), "THIS ROLL IS FOUR SHOTS" | Cartão "Este rolo tem quatro quadros." + **Carregar o filme** | Feito sem latas 3D |
| C5 | Visor circular funcional: enquadrar, trocar cena, contador, "ROLL DONE" | Visor circular com anel e colchete de foco que acende em foco. Enquadra por ponteiro, arrasto e setas; foco e abertura por sliders e teclas; troca entre 4 cenas; dispara com Espaço/Enter/botão; obturador trava no fim do rolo | **Feito e testado** (E2E desktop + toque mobile) |
| C6 | Quatro papéis revelam aos poucos sob luz de segurança | Quatro cópias revelam com atraso escalonado (curva de densidade), luz vermelha, % de revelação. A imagem revelada é a capturada. | **Feito e testado** |
| C7 | Parede de 10.026 fotos; os 4 quadros destacados; panorama curvo | Arco espacial 3D só com os quadros do visitante; detalhe em `<dialog>` com ←/→; o índice é preservado ao fechar. **Sem acervo coletivo inventado.** O portfólio real segue no cap. 04. | Feito (parede coletiva **não** reproduzida: exigiria fotos de terceiros ou números inventados) |
| C8 | Mesa com as cópias, créditos, latas caindo com física | Fechamento com CTAs reais (trabalhos, orçamento, resgate privado) e **Novo rolo** | Feito sem física |

## Diferenças deliberadas
1. **Nenhum asset, código, som, fonte ou texto da Kinoria** (ver `asset-rights.csv`).
2. **Cenas de laboratório procedurais**, rotuladas, no lugar das cenas fotográficas da referência. Faltam fotos próprias de Pedro.
3. **Scroll nativo.** A referência usa timeline virtual (`scrollY` sempre 0). Aqui o ritual é uma seção em fluxo, com controles próprios e "Pular o ritual". Requisito do projeto: navegação livre, teclado e reduced motion.
4. **Sem áudio** neste slice.
5. **3D completo** (câmera GLB, mão escaneada, ocular WebGL) **não** reproduzido. Exige modelo próprio fotorrealista (Blender) ou filmagem macro própria. Ver o pedido ao operador no `LOGBOOK`.
