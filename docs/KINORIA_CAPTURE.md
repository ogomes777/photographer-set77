# Captura pública da Kinoria

Masson solicitou em 15/12/2026 a transferência dos recursos públicos executáveis da Kinoria para servir como base de desenvolvimento. A implementação anterior seguiu um prompt que exigia reinterpretação e impedia esse reaproveitamento. Isso explica a divergência de direção, sem comprovar paridade visual de qualquer versão.

A captura fica em `lab/kinoria`, com HTML, módulos, modelos, imagens, sequências, fontes e sons encontrados em referências estáticas e no inventário do navegador. O manifesto registra URL, tamanho, SHA-256 e falhas. Alguns candidatos vêm de comentários e caminhos de desenvolvimento presentes nos bundles e podem não existir no site publicado. Falhas de candidatos não equivalem automaticamente a recursos ausentes da experiência.

Execute `npm run dev:kinoria` para servir a captura na porta 4177, usando os caminhos de raiz esperados pelos módulos. `npm run build:kinoria` cria `dist` com a captura. A aplicação React existente mantém seu build habitual.

O coletor percorre dependências estáticas e tabelas de frames, com uma lista complementar de URLs observadas no navegador. Os arquivos capturados mantêm seus bytes originais. Serviços remotos, código privado de servidor e recursos que só aparecem em estados ainda não visitados não estão garantidos. Abertura, fotografia, revelação, arquivo, sobre, retorno e mobile precisam de verificação visual local antes de afirmar reprodução integral.

O repositório remoto é público. A revisão automática bloqueou o push da captura por considerar que seria uma publicação externa sem autorização explícita desse destino público. Após essa solicitação, Masson autorizou o envio. Os recursos foram materializados e confirmados na branch pública de desenvolvimento. A Vercel existente exige autenticação. O deploy atual não foi alterado.

## Verificação realizada

929 recursos capturados, 91.246.680 bytes. SHA-256 de todos os registros validado. Servidor HTTP local respondeu 200 nas rotas `/`, `/details`, `/shot`, `/archive` e `/about`, no módulo de entrada e no GLB da câmera de 5.951.044 bytes. Isso verifica entrega HTTP e integridade, sem comprovar renderização ou interação. Build estático da captura concluído. A verificação detalhada das tabelas está em `lab/kinoria/verification.json`. Há 286 candidatos não resolvidos no manifesto, incluindo nomes citados em comentários e caminhos de desenvolvimento.

Em 15/12/2026, após a explicação de que o destino GitHub é público, Masson pediu novamente o envio ao projeto. Essa instrução autoriza o push desta branch. A configuração Vercel desta branch usa o build da captura e permite os iframes da mesma origem necessários à experiência. O build React continua disponível por `npm run build`.

A prévia da Vercel renderizou visor e câmera sobre a mesa e abriu SHOT com câmera e seleção de rolo. A captura foi ampliada para incluir caminhos dinâmicos de detalhes, abertura, arquivo e atlas de etiquetas. O documento `KINORIA_CLAUDE_HANDOFF.md` descreve continuidade e lacunas de verificação.
