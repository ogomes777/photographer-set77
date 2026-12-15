# PHOTOGRAPHER SET / KINORIA ADD-ON
Kit adicional de investigação e implementação independente. Não é um espelho do site. Inclui referência fornecida pelo usuário, métricas de todos os frames, prancha, scripts, 7 agentes, 4 skills e motor de estados original testado.

## Windows PowerShell (ou terminal equivalente)
1. Extraia no workspace de produção mantendo .claude. Não publique evidence/ e captures/ no site nem em repositório público.
2. `python -m pip install -r requirements.txt`
3. `python -m playwright install chromium`
4. `python scripts/audit.py --seconds 180 --video` (janela visível; navegue manualmente; gravação opcional).
5. `python scripts/frames.py evidence/reference.mp4 --out captures/frames` (adicione --export-all para PNGs de todos os quadros; pode gerar centenas de MB).
6. `node --test tests/ritual.test.mjs` (Node >=20).
7. Envie PROMPT_CLAUDE.md ao Claude Code com este workspace e os 4 ZIPs anteriores. Acesso a navegador e internet deve existir no ambiente; não está garantido pelo prompt.

A captura não baixa código/asset proprietário; metadados servem ao estudo. Não compartilhe cookies, tokens ou dados de terceiros. Para incorporar a implementação original obtenha licença do titular. O motor é um protótipo de lógica, não landing pronta. As dependências devem ser fixadas em versões após validação no ambiente de produção. O vídeo de estudo está em resolução 832x464, não 4K.
