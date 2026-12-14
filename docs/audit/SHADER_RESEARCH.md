# SHADER_RESEARCH — técnicas observadas e implementações próprias

Regra: estudamos o **mecanismo** observável e escrevemos implementação própria. Nenhum GLSL de terceiros foi copiado para `src/`. Os trechos citados em `DEVTOOLS_AUDIT.md` servem só de evidência.

## 1. Técnicas observadas
| # | Técnica | Onde | Como funciona (observado) | Uso no PHOTOGRAPHER SET |
|---|---|---|---|---|
| S1 | Abertura que vira tela | Kinoria (`uAp`, `uOpen`, `uApGrow`, `uBulge`) | Um retângulo de abertura no UV do cano cresce até a imagem ocupar a tela, com leve bulge. | **Implementado de outro jeito:** máscara DOM `clip-path: circle()` com centro na abertura projetada da lente (`projectAperture()` + `coverRadius()`). Fica fora da GPU, nítido em qualquer DPR, e o conteúdo da placa permanece acessível no DOM (cap. 03). |
| S2 | Bokeh / DOF por CoC | Kinoria (`uCoC`, amostragem em disco) | Desfoque com amostras num disco escalado pelo círculo de confusão. | `paintBokeh()` em Canvas 2D: destaques de 9 lados (íris de 9 lâminas), composição `lighter` e gradiente "onion ring", tudo procedural, com seed. Rotulado "não é fotografia". DOF real em WebGL fica para quando houver foto própria do hero. |
| S3 | Pós-processo cinematográfico (bloom, halação, grão, vinheta, shoulder) | Kinoria | Blur separável → bright-pass → bloom; composição com halo tingido, grão animado e tonemap suave. | ACES tone mapping do three + feixe aditivo com halo + grão CSS (`.grain`). Bloom em tela cheia ficou de fora: custo de fill-rate no mobile. Revisar com perfil em aparelho real. |
| S4 | Contorno Sobel com seleção por profundidade em alpha | 35mm (`Gx`, `tDiffuse1/2`, distância em alpha) | Duas render targets; o alpha guarda a distância à câmera; o contorno mais próximo vence. | Não usado: a estética de wireframe é a assinatura do 35mm. Nosso diagrama técnico usa callouts SVG ancorados à projeção 3D. |
| S5 | Película em hélice | 35mm (`cos/sin(uXZfreq*theta+uOffset)`) | O vertex shader enrola um plano num cilindro; o scroll anima `uOffset`. | Reservado (REF-027 "linha do tempo em película"). Se entrar, será implementação própria com outro perfil e outra textura. |
| S6 | Revelação negativo → positivo | 35mm | `1-rgb` misturado à cor do filme e cortina por `step(progress, uv.y)`. | Candidato para o cap. 05 (projeto), sobre foto própria. Exige fotografia autorizada: lacuna. |
| S7 | Planos DOM↔WebGL com curvatura por velocidade | vvisual (`u_dom`, `u_slider_speed`) | Cada `<img>` vira um plano na mesma posição e curva com a velocidade do scroll. | Não usado no arquivo (cap. 04): o arco de cartões usa transform 3D CSS e `arcPose()`. Motivos: imagens acessíveis, zero WebGL extra e uma única cena WebGL no site. |
| S8 | Wipe + lente bulge entre páginas | vvisual | `mix(img1,img2,step(p.y,u_transition))` com distorção radial ponderada pela velocidade. | Substituído por View Transitions API (`viewTransition` do router + `project-frame`), com fallback instantâneo. |
| S9 | Campo fluido no ponteiro (curl noise) | Kinoria (`uVel`, `uPush`, `uCurl`) | Advecção acumulada pela velocidade do cursor. | Não usado: decorativo e caro em mobile. |
| S10 | Pele SSS / papel / poeira | Kinoria | Materiais específicos do produto deles. | Não aplicável. |

## 2. Shaders e materiais próprios (em produção no protótipo)
`src/features/story/optics/LensScene.ts`:
- **Vidro óptico:**
  - `MeshPhysicalMaterial` com `transmission 1` e `ior 1.62`;
  - `iridescence 0.55` (coating AR), com espessura de 180 a 520 nm via `iridescenceThicknessMinimum` e `Maximum` (r187);
  - clearcoat.
- **Ambiente:** PMREM gerado de softboxes emissivos, faixa rubi e piso quente. Não há HDRI de terceiros.
- **Feixe de luz (ShaderMaterial aditivo, código nosso):**
  - termo de fresnel de incidência;
  - cabeça que percorre o eixo óptico conforme `beam`;
  - ruído de fluxo;
  - halo de raio 0.42.
- **Íris de 9 lâminas:** geometria reconstruída por frame (anel com furo de 9 lados + linhas de costura) a partir de `iris` em `opticalState(p)`.
- **Anel serrilhado:** modulação de vértices. A gravação é uma `CanvasTexture` em layout polar.

## 3. Orçamento e fallback
- Uma cena WebGL por página.
- DPR ≤ 1.75; ACES; `powerPreference` padrão.
- O renderer é descartado com `forceContextLoss()` ao sair.
- Sem WebGL: pôster SVG (`LensPoster`).
- Reduced motion: 3 quadros estáticos via `toDataURL`, depois o renderer é descartado.
- Medição de GPU em aparelho real: **pendente** (ver LOGBOOK, bloqueios).
