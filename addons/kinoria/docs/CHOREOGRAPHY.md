# Kinoria: mapa temporal / arquitetura original SET
Timestamps da gravação enviada, não duração das animações originais. A câmera física que gravou o monitor se move e produz reflexos. Português na tela pode vir da tradução do navegador. Não inferir fonte, cor absoluta, FPS ou contador de disparos exatos a partir da gravação. O CSV mede 3032 quadros; a prancha contém 34 amostras visuais a cada ~3 s. Picos de diferença não são necessariamente cortes.

| Trecho | Observado na gravação | Por quê / mecanismo proposto para SET | Critério de aceitação |
|---|---|---|---|
| 0–12s | Mesa de madeira, câmera e impressões, título monumental, interlúdio brilhante/visor, retorno à mesa | Establishing shot e objeto central; filme real pré-renderizado + máscara e âncora de lente | Imagem editorial legível, retorno sem salto, vídeo com poster |
| 12–33s | Impressão em destaque, palavras grandes e números, fundo preto, reflexos quentes | Impressão vira camada narrativa; escala e máscara de texto com progressão reversível | Texto não colide com foto; leitura sem motion |
| 33–43s | Câmera aparece em detalhe e na mão, tipografia sobreposta | Match cut por lente/corpo e mudança de escala; filmagem real ou GLB original PBR | Perspectiva coerente e sombras realistas |
| 43–49s | Mesa com rolos, câmera vista por trás, aproximação para a lente/abertura circular | Preparação do ritual e portal; sequência original de carregamento do filme | Lente mantém centro de projeção entre cortes |
| 49–61s | Visor circular com cenas, controles e marcas; aproximação/detalhe da câmera | Interface de captura com máscara circular, estado de disparo e feedback; cenas próprias | Botão, teclado e toque funcionam; quantidade limitada configurável |
| 61–71s | Quatro papéis claros viram fotografias; luz e composição variam | Tempo de revelação como recompensa, blend de exposição e textura | A fotografia permanece a mesma após revelação; sem vazamento antes da autorização comercial |
| 71–91s | Mosaico espacial de fotografias, seleção de uma cena, foto maior curva, retorno | Arquivo navegável: pontos ao longo de arco, seleção por índice, câmera interpolada | Navegação acessível, detalhe e volta preservam posição |
| 91–101s | Retorno à mesa com quatro impressões, créditos e objetos claros | Fechamento circular; reapresentação da memória capturada e CTA | Encerramento sem perder seleção; CTA real |

## Motor proposto
- Ritual: load → viewfinder → exposed → developing → archive. Capacidade padrão do protótipo 4 (decisão de produto, não regra verificada da referência). Separar progressão reversível de scroll de estados de captura irreversíveis. Ver engine/ritual.mjs.
- Timeline: progresso normalizado por capítulo; damp exponencial dt em segundos; máscara de lente centrada e continuidade de exposição; ângulos de câmera interpolados via quaternion quando em 3D.
- Óptica: filme macro real para abertura; modelo original em Blender apenas se realismo comprovado; materiais de metal anodizado, couro, vidro; iluminação de área, ambiente HDRI licenciado, reflexos, profundidade de campo moderada. Não aplicar bloom indiscriminado.
- Galeria: posições no arco x=R*sin(theta), z=R*cos(theta); textura própria otimizada; selecionar por ID; virtualização de itens; fallback lista.
- Comercial: ritual é opcional; galeria de cliente continua com autorização no servidor, QR individual, sessão e passkey se disponível. Não usar captura fictícia como autenticação.
- Produção: 4K como master autoral, versões web dimensionadas e poster; gravação de referência 832x464 não serve como master.
