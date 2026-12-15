# Base Kinoria para desenvolvimento

Pedido atual de Masson em 15/12/2026: usar a experiência executável pública da Kinoria como base e evoluir o projeto a partir dela. A captura fica em `lab/kinoria`, com o manifesto de origem e SHA-256. A branch `codex/kinoria-public-snapshot` mantém também a aplicação React anterior, que pode ser compilada pelo comando original.

## Execução

- `npm run dev:kinoria` serve o cliente capturado na porta 4177.
- `npm run build:kinoria` copia a captura para `dist`.
- `python3 tools/verify_kinoria.py` verifica integridade e tabelas de frames.
- `python3 tools/materialize_kinoria.py` restaura arquivos do manifesto e exige os mesmos hashes.

A configuração Vercel desta branch usa o build da captura. Os caminhos `/details`, `/shot`, `/archive` e `/about` precisam das regras de rewrite e de iframes da mesma origem. Preservar caminhos, query strings e comunicação entre frames. O arquivo `capture-manifest.json` guarda URLs públicas, não credenciais.

## Dependências observadas

O HTML inicial carrega módulos ES que iniciam o visor, o filme da câmera, a navegação virtual, o cursor e o som. `hero_baked` lê tabelas de frames para corpo e sombra. `rows` monta os caminhos `/assets/details2/<key>.webp` a partir das chaves de `details_copy`, e `/assets/opens/01.webp` até `20.webp`. O fluxo usa `/bench/film_bench.html`, módulos `SHOT`, workers e shaders. O visor usa `finderseq/frames.json` e `findermatte/matte.json`. A mesa usa uma sequência de 180 frames. O módulo de About usa imagens de arquivo e atlas de etiquetas com nomes montados em execução.

## Evidências e lacunas

Na primeira prévia da Vercel, o visor e a câmera sobre a mesa renderizaram. O menu SHOT abriu a cena original com câmera e seleção de rolo. A conferência encontrou imagens de detalhes ausentes e isso motivou a ampliação da captura. As cinco tabelas encontradas passaram na verificação de arquivos e hashes.

Ainda é necessário validar o ciclo completo de escolha de rolo, quatro fotos, revelação, arquivo, About, retornos e mobile em estados equivalentes aos do original. Não declarar 100% de fidelidade nem concluir que todas as dependências dinâmicas foram capturadas com base apenas no build ou no número de arquivos. Há candidatos não resolvidos no manifesto, incluindo caminhos citados em comentários de desenvolvimento. Código privado de servidor e fontes não expostas pelo site não foram obtidos.

Para continuar, compare a execução desta captura com a referência no mesmo viewport e no mesmo estado. Corrija caminhos e dependências ausentes antes de trocar motores, modelos, imagens ou a arquitetura. As decisões antigas de reinterpretar o visual pertencem à versão anterior. Registre qualquer mudança nova e sua evidência.

## Ampliação após teste do arquivo

A galeria inicialmente não renderizava por depender de `/{scene}_cuts/{cuts,collage}.json` e das imagens nos níveis `r160`, `r320` e `r768`. O restaurador agora expande os quatro catálogos em seus 1.360 registros e captura os três níveis de imagem, com hashes e commit na branch. A galeria renderizou na prévia depois dessa correção. SHOT também monta os nomes dos vídeos `/transition/assets/{NOON,RUSH,NEON,POSE}.mp4` e das quatro imagens `/finderdemo/*.jpg`; essas dependências foram acrescentadas ao restaurador. As fontes opcionais `/SOURCE/*_2160.mp4` retornaram 404 no próprio site de origem durante a conferência. Não afirmar acesso a essas fontes.
