# FRAME_BY_FRAME_ANALYSIS — perícia das 27 gravações de referência

**Fonte:** `references/media/lot-00{1,2}` (gravações de tela recebidas pelo WhatsApp; uso interno de estudo; gitignored).
**Método (2026-12-14):**
- `ffprobe` em todos os arquivos.
- Detecção de corte `ffmpeg select='gt(scene,0.12)'`.
- Folhas de contato com timestamp (`fps`, `drawtext`, `tile`).
- Perfis de energia de movimento com numpy: diferença absoluta média entre quadros consecutivos, acumulada e normalizada, comparada a curvas de easing.

> **Limites honestos**
> - São **gravações comprimidas de Reels/Stories**, não masters. Resolução de 464×832 a 832×464 (uma de 576×1024), H.264 a 0,66–1,33 Mbps, taxa de quadros variável. **Nenhuma é 4K**, e a taxa de quadros é a da gravação, não a do site.
> - Os perfis misturam o easing do site com a velocidade do scroll de quem gravou. São **proxies**, não medições de timing.

## 1. Inventário técnico
| Horário | Ref | Duração (s) | Dimensões | Bitrate (bps) | Cortes (limiar 0.12) |
|---|---|---|---|---|---|
| 00.19.05 | REF-001 Tidewell | 10.23 | 832×464 | 1 319 565 | 5 |
| 00.20.53 | REF-002 Mainframe | 12.40 | 832×464 | 1 306 467 | 0 |
| 00.22.44 | REF-003 Busto vermelho | 10.13 | 832×464 | 1 329 123 | 0 |
| 00.25.19 | REF-004 Aperture Row | 9.73 | 832×464 | 1 300 396 | 8 |
| 05.06.42 | REF-005 Blip | 33.57 | 576×1024 | 900 912 | 0 |
| 05.06.51 | REF-006 Kron | 57.99 | 832×464 | 767 988 | 12 |
| 05.06.56 | REF-007 Aster | 29.39 | 832×464 | 905 096 | 0 |
| 12.54.53 | REF-008 Kinoria | 101.05 | 832×464 | 657 107 | 28 |
| 12.58.28 | REF-009 35mm | 39.24 | 832×464 | 772 898 | 2 |
| 13.00.59 | REF-010 Visualbusiness | 18.68 | 832×464 | 903 347 | 2 |
| 13.49.59 | REF-012 VISUALS | 30.39 | 464×832 | 887 301 | 11 |
| 13.50.05 | REF-013 Snapa | 15.07 | 464×832 | 922 283 | 4 |
| 13.50.09 | REF-014 Lucid One | 12.34 | 464×832 | 923 034 | 4 |
| 13.50.12 | REF-015 OPTIVRA | 10.17 | 464×832 | 916 561 | 3 |
| 13.50.18 | REF-016 Michonmotion | 16.64 | 464×832 | 878 693 | 3 |
| 13.50.21 | REF-017 Simple Scroll | 9.53 | 464×832 | 881 791 | 1 |
| 13.50.40 | REF-018 Fotografia Autoral | 56.04 | 464×832 | 777 393 | 8 |
| 13.50.45 | REF-019 Lumora Blue | 11.85 | 464×832 | 872 264 | 6 |
| 13.50.49 | REF-020 Lumora Amber | 11.50 | 464×832 | 838 955 | 0 |
| 13.50.53 | REF-021 Lumora Blue II | 10.42 | 464×832 | 901 499 | 4 |
| 13.50.56 | REF-022 Grain Theory | 10.13 | 464×832 | 924 755 | 32 |
| 13.51.05 | REF-023 Canon Concept | 24.93 | 464×832 | 911 483 | 36 |
| 13.51.14 | REF-024 Sayooj | 26.18 | 464×832 | 898 107 | 1 |
| 13.51.27 | REF-025 IN FRAME | 35.02 | 464×832 | 767 949 | 55 |
| 13.51.32 | REF-026 Shot on Film | 14.82 | 464×832 | 918 410 | 11 |
| 13.51.39 | REF-027 Wedding Strip | 18.27 | 464×832 | 845 546 | 0 |
| 13.51.50 | REF-028 Capture/Moments | 26.55 | 464×832 | 838 416 | 1 |

REF-011 (Analogue aF-1) não tem gravação; foi auditado ao vivo. Leitura dos cortes:
- **Poucos cortes** (0 a 4) indicam animação contínua dirigida por scroll, o mecanismo que nos interessa.
- **Muitos cortes** (Grain Theory 32, Canon 36, IN FRAME 55) indicam montagem de vídeo, troca de página ou bordas de alto contraste em movimento rápido.

## 2. Sequências observadas (folhas de contato)
- **REF-015 OPTIVRA:**
  - ≈0–1,7 s: domo da lente com "BEYOND THE FRAME".
  - ≈1,7–2,5 s: vista explodida com feixe dourado ("PRECISION IN EVERY DETAIL").
  - ≈2,9–3,7 s: câmera ("CAPTURE THE EXTRAORDINARY").
  - ≈4,1–4,5 s: dolly-in, com uma foto **dentro** da lente.
  - ≈4,9 s: foto em sangria total.
  - ≈5,7–6,9 s: mosaico.
  - ≈7,3–7,7 s: cards de produto.
  - ≈8,1–8,5 s: retorno à lente.
  - **É o arco principal dos nossos cap. 01–03.**
- **REF-014 Lucid One:**
  - Fundo marfim.
  - ≈4,4–5,2 s: dolly até a íris com feixe âmbar.
  - Depois sensor e remontagem.
- **REF-017:** montagem lente→corpo sobre pedestal; reversível ao voltar o scroll.
- **REF-016:**
  - Números focais gigantes (16 / 2 / 0.95).
  - Elementos explodidos com a luz passando.
  - Retrato noturno com bokeh + "Reserve".
- **REF-026:** câmera instantânea → impressão sai → hero escuro "Cars, brands and people. Shot on film."
- **REF-009 (gravação):** headline em PT ("OFÍCIO ATEMPORAL") sobre wireframe de câmera. O site ao vivo mostra "TIMELESS CRAFT" (DEVTOOLS_AUDIT §2): a gravação é de outra versão ou de outro idioma.
- **REF-012 VISUALS:** LCD da câmera → "The Archive" → "ONE EYE. Every room." → "PICK A print." → "RAW IS JUST the start." → wordmark.
- **REF-018:** mesa de cortiça com impressões → projetos NEBLINA, ROSTOS e NEON (FLIP) → retorno à mesa.
- **REF-004 Aperture Row:**
  - Anel de câmeras girando em passos, com motion blur.
  - Íris "OPENED. CLEANED. CALIBRATED.".
  - Gaveta, flash e feedback de compra.
- **REF-001 Tidewell:**
  - Ícones pixel → "Tides in Motion".
  - Cards em leque → dispersão → arco.
  - Janela de céu + câmera → sangria total.
  - Manifesto escuro.

## 3. Perfis de movimento (proxy)
`t25/t50/t75` = fração da janela em que se acumulam 25/50/75% da energia de movimento. Curva linear ≈ [.25, .50, .75].
| Trecho | Janela (s) | t25 / t50 / t75 | Curva mais próxima | Pico (s) |
|---|---|---|---|---|
| REF-015 dolly-in + máscara da lente | 4,3–5,6 | .338 / .468 / .597 | cubicInOut | 5,00 |
| REF-015 lente explodida + feixe | 1,8–2,9 | .169 / .446 / .862 | ~linear | 2,83 |
| REF-014 dolly até a íris | 4,6–6,4 | .283 / .425 / .538 | cubicInOut | 5,46 |
| REF-017 montagem lente→corpo | 1,7–3,4 | .310 / .530 / .710 | linear (scrub) | 2,81 |
| REF-016 elementos + luz | 7,6–9,6 | .127 / .331 / .585 | cubicOut | 8,27 |
| REF-026 impressão → hero | 2,6–4,4 | .245 / .509 / .755 | linear | 3,53 |
| REF-018 mesa → projeto | 13,0–18,8 | .185 / .376 / .688 | linear | 18,10 |
| REF-012 arquivo → "pick a print" | 12,5–16,0 | .072 / .130 / .255 | expoOut | 12,83 |
| REF-001 leque → arco | 2,9–4,7 | .208 / .642 / .736 | linear | 4,20 |
| REF-004 anel, um passo | 2,6–3,5 | .400 / .560 / .680 | cubicInOut | 3,12 |
| REF-001 janela de céu → sangria | 5,0–5,8 | .500 / .727 / .818 | cubicIn | 5,63 |

### Leituras aplicadas
1. **As transições "de câmera"** (dolly, portal, passo do anel) têm perfil **in-out**. Usamos `cubicInOut` na aproximação (.10–.24), no retorno (.60–.74) e no portal (.74–.90).
2. **As revelações de peças** são quase lineares na gravação, porque o scroll dirige direto. Usamos `glide = cubic-bezier(.25,.75,.2,1)`, com saída suave sem atraso, na explosão (.24–.46). Num scrub o usuário controla a velocidade, então uma curva com desaceleração final evita o "tranco" no fim do gesto.
3. **Transições de arquivo/UI** são `expoOut` (REF-012, e vvisual usa `expo.out` em GSAP). Base de `--ease-out-expo` nos componentes.
4. **Entrada em sangria** é `cubicIn` (REF-001): aceleração no fim. Aplicado no fade final do canvas (.88–.94).
