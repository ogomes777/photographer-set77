# PHOTOGRAPHER SET™ — Production kit / 2026-12-14
By Pedro Masson · Powered by SET77 Labs

## Comece aqui
1. Crie o repositório privado `ogomes777/photographer-set` em https://github.com/new. Não inicialize com README se for importar uma árvore já existente.
2. Extraia todos os ZIPs numerados **no mesmo diretório vazio**, preservando caminhos e arquivos ocultos `.claude/`. Cada parte é um ZIP independente, não um arquivo multipart binário.
3. Abra essa pasta no Claude Code (local ou cloud com acesso ao workspace). Se a interface não descompactar anexos, extraia localmente e disponibilize a árvore para a sessão. Os agentes só são carregados como agentes de projeto se os arquivos estiverem realmente no workspace. Não assuma que o upload de ZIP por chat instala skills.
4. Leia `PROMPT_MESTRE.md`, `CLAUDE.md`, `docs/00-PRODUCT.md`, `docs/01-STORYBOARD.md` e `references/INDEX.md`. Rode `python3 scripts/verify_manifest.py` após extrair todas as partes. Rode `node --test starter/tests/*.test.mjs` para os motores fornecidos.
5. Abra `starter/demo/index.html` via servidor HTTP (`python3 -m http.server 8080` na raiz; /starter/demo/). É um laboratório funcional original, não a landing aprovada. Não usa imagens de terceiros. Webcam local opcional com mira genérica sem análise; localhost/HTTPS necessário.
6. No Claude, cole `PROMPT_PARA_CLAUDE.txt`. Não publique até validar os gates de `docs/09-QA.md` e disponibilizar mídia própria e consentida. Configure segredos exclusivamente na plataforma.

## O que está entregue
- Agentes e skills de projeto declarativos; orquestração, direção, storyboard, referências, operação, arquitetura e critérios de qualidade.
- Os 27 MP4 originais recebidos, JPEG e pranchas/JSON dos dois lotes, três briefings (2 originais + Mainframe transcrito), links e dossiês. A pasta de estudo NÃO é biblioteca licenciada para produção.
- Código original de laboratório: progresso e easing, inércia, fan/wheel, fila de vídeo scrub, cálculos comerciais, controle de acesso puro e demo local. Sem deploy, banco aplicado, credenciais, ou checkout ativo.
- Sem código/HTML proprietário extraído de sites; sem download de fontes ou mídias externas. Referências internas no GitHub foram localizadas, mas seus arquivos não foram copiados para este kit. A sessão de produção deve validar acesso e analisar os componentes autorizados.

## Limites e decisões
Identidade proposta, seções, stack, metas e textos são hipóteses de produção para validação. Não existe filmagem autoral 4K no material de estudo; capturar/editar material próprio antes de aprovar a experiência pública. A área privada usa código QR individual, conta e opcional passkey nativa; a webcam é apenas uma interface opcional com efeito visual, não identificação biométrica. Não classificar pessoas em imagens ou prometer identificação automática. Os eventos exigem autorização e fluxo de retirada/privacidade.

## Git
Não versionar vídeos de referência nem fotos privadas. `.gitignore` exclui study/media, chaves, dumps e originais. Mantenha os ZIPs fora do repo; use workspace privado para análise, ou armazene referências em diretório de trabalho autorizado. Não inclua secrets em prompts, commits ou artefatos.
