# ANIMATION_BLUEPRINTS — contratos de movimento implementados

Todos os blueprints seguem o mesmo contrato (`docs/03`, `src/shared/motion`):
- **Uma entrada normalizada `p ∈ [0,1]`.** Ela vem do scroll nativo (sticky) ou de um índice discreto, e passa por uma função **pura e determinística** de estado.
- **O render só lê o estado.** Voltar o scroll reproduz exatamente os mesmos quadros (testado em `tests/unit/timeline.test.ts`).
- **Amortecimento independente de FPS:** `damp(cur, target, tau, dt) = cur + (target-cur)·(1-e^{-dt/tau})`. Usado só em ponteiro fino; em toque o progresso é direto.
- **Um rAF por experiência** (`MotionClock`), que para quando a aba fica oculta, quando não há trabalho e no unmount.
- **Reduced motion:** sem scrub. Usamos estados estáticos equivalentes ou conteúdo direto.

## BP-01 · Filme óptico (cap. 01–03) — `src/features/story/optics/timeline.ts`
Seção `#filme`: altura 380svh no mobile e 520svh no md+, com palco sticky de 100svh.
| Segmento de p | Evento | Curva | Referência de mecanismo |
|---|---|---|---|
| 0 – .08 | hero: headline e CTA legíveis, lente em ¾ | — | Kron, Mainframe |
| .08 – .20 | `heroCopy` 1→0 (saída com máscara) | linear | — |
| .10 – .24 | aproximação: distância 8,6→6,4; azimute −.22→.28 | cubicInOut | REF-014, REF-015 |
| .24 – .46 | explosão dos grupos ópticos (`explode` 0→1) + órbita +.72 rad | glide (.25,.75,.2,1) | REF-015, REF-016, REF-009 |
| .27 – .64 | copy do cap. 02, entra em .27–.32 e sai em .58–.64 | linear | — |
| ~.30 – .60 | feixe percorre o eixo (`beam`, `beamGain`) | — | REF-014, REF-016 |
| .47 – .60 | íris fecha e reabre: `iris = lerp(.92,.32, sin(π·range))` | senoidal | REF-004, REF-016 |
| .60 – .74 | retorno: `explode` 1→0, órbita −1.0 rad (volta exata a 0) | cubicInOut | REF-017 |
| .74 – .90 | portal: `clip-path: circle(r)` centrado na abertura **projetada**; r até `coverRadius` | cubicInOut | REF-015 (4,3–5,6 s) |
| .86 – .93 | placa/foto e copy do cap. 03 | linear | REF-026 |
| .88 – .94 | canvas some (`canvasOpacity`) | linear | REF-001 |
- **Enquadramento:** `camera.setViewOffset` desloca a lente para o lado oposto ao texto (desktop) ou para baixo e para cima (mobile). Mantém a lente visível sem sobrepor a copy.
- **Fallbacks:**
  - sem WebGL: `LensPoster` SVG;
  - reduced motion: 3 quadros estáticos (p = .03, .5, .95), depois o renderer é descartado.
- **Lacuna:** a placa do cap. 03 deveria ser a foto hero E (própria). Hoje é bokeh procedural rotulado.

## BP-02 · Arquivo em arco (cap. 04) — `src/features/archive/ArchiveArc.tsx`
- `arcPose(i - offset)` → translate/rotate/scale/opacity por cartão. O offset é amortecido até o índice ativo.
- **Entradas:** botões anterior/próximo, setas do teclado e arrasto com snap. **Sem wheel hijack.**
- **Abertura:** `Link viewTransition`, com `view-transition-name: project-frame` no cartão ativo. Sem suporte, a navegação é instantânea.
- **Referências de mecanismo:** REF-001 (leque → arco), REF-018 (mesa → projeto, FLIP) e REF-025 (galeria curva, aqui em DOM e não em WebGL).
- **Estado de conteúdo:** um projeto publicado (o próprio laboratório); os demais aparecem "Em curadoria" (aria-disabled). Não há portfólio inventado.

## BP-03 · Visor (cap. 07) — `src/features/events/Viewfinder.tsx`
- **Fluxo:** idle → clique → `getUserMedia({video:{facingMode:'user'},audio:false})` → prévia local espelhada por CSS → retículo SVG fixo + linha de scan (`vf-scan`).
- Nada de canvas readback, captura ou upload. Verificado no E2E: nenhuma requisição não-GET durante o uso.
- **Parada:** fechar, pular, unmount, `pagehide`, aba oculta, track encerrada, erro, e promessa tardia (guard por `requestId`).
- **Texto:** "Visor local ativo. Nenhuma identidade foi verificada." Nunca "rosto verificado".

## BP-04 · Revelação de capítulos (05–08)
- `Reveal` (IntersectionObserver, uma vez por elemento): opacidade + translate de 24 px com `--ease-out-expo`.
- Reduced motion: aparece direto.

## BP-05 · Área privada
- Transições discretas, sem motion decorativo: o foco é a tarefa.
- O total do carrinho vem sempre do servidor (debounce de 200 ms, requisição cancelável).
- A página do pedido faz polling a cada 3 s (até 2 min, só com a aba visível).

## Pendências de motion
- Medir em aparelho real (Android médio e iPhone) com trace de Performance. A meta é perto de 60 fps no desktop; o mobile deve ficar fluido. Nenhum FPS foi medido ainda.
- Revisar o easing do portal quando a foto hero real existir: o match-cut depende do enquadramento da foto.
