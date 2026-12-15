/**
 * Site copy. PT-BR is primary (docs/01-STORYBOARD.md "copy proposta"); EN is a semantic draft.
 * Everything here is a production hypothesis awaiting Pedro Masson's approval — see GAPS.
 * Rule (CLAUDE.md): no invented clients, cases, prices, metrics, testimonials or results.
 */
export type Locale = 'pt' | 'en';
/** Values accepted by POST /api/quotes (server/quotes.ts). Labels are localized; values never are. */
export type QuoteKind = 'retrato' | 'evento' | 'marca' | 'editorial' | 'outro';

const pt = {
  meta: {
    title: 'PHOTOGRAPHER SET™ — Pedro Masson · Fotografia autoral',
    description: 'Fotografia autoral de Pedro Masson. Portfólio, orçamento e acesso privado às suas fotos de evento.',
  },
  skip: 'Pular para o conteúdo',
  nav: { work: 'Trabalhos', photographer: 'Fotógrafo', myPhotos: 'Minhas fotos', quote: 'Orçamento', menu: 'Menu', close: 'Fechar', lang: 'EN', langLabel: 'Read in English' },
  brand: { by: 'por Pedro Masson', powered: 'Powered by SET77 Labs' },
  ch01: { n: '01', label: 'O olhar', title: 'O instante não volta.', explore: 'Explorar trabalhos', find: 'Encontrar minhas fotos' },
  ch02: {
    n: '02', label: 'A luz', title: 'Tudo começa com a luz.',
    body: 'Antes de existir uma imagem, existe o caminho que a luz percorre: vidro, diafragma, foco. É nesse caminho que o olhar se transforma em fotografia.',
    skip: 'Pular para o portfólio',
    callouts: { front: 'Grupo frontal', iris: 'Diafragma · 9 lâminas', rear: 'Grupo traseiro' },
  },
  ch03: { n: '03', label: 'O instante', title: 'Um olhar. Infinitas histórias.' },
  ch04: {
    n: '04', label: 'O arquivo', title: 'Trabalhos selecionados',
    intro: 'O acervo abre por projeto. Só entram aqui categorias com material próprio e autorizado.',
    filters: ['Retratos', 'Eventos', 'Marcas', 'Editorial'],
    curating: 'Em curadoria',
    prev: 'Projeto anterior', next: 'Próximo projeto', open: 'Abrir projeto', frames: 'Quadros do arquivo',
  },
  ch05: { n: '05', label: 'A história', title: 'Cada história tem seu próprio ritmo.', cta: 'Ver o projeto' },
  ch06: {
    n: '06', label: 'O fotógrafo', title: 'Pedro Masson.', subtitle: 'Fotografia que acontece de verdade.',
    body: 'Fotógrafo com origem em Araxá, Minas Gerais. Fotografa pessoas, eventos e marcas com luz controlada e presença discreta.',
  },
  ch07: {
    n: '07', label: 'Seu registro', title: 'Você estava lá. Encontre seu registro.',
    body: 'Recebeu um cartão com QR ou código durante a sessão? Ele dá acesso só às fotos associadas a você, depois que você confirmar sua conta.',
    cta: 'Resgatar minhas fotos',
  },
  ch08: {
    n: '08', label: 'Próximo frame', title: 'Vamos criar o próximo frame?', cta: 'Solicitar orçamento',
    services: [
      { name: 'Retratos', text: 'Sessões individuais e de família, em estúdio ou locação.' },
      { name: 'Eventos', text: 'Cobertura com entrega privada por QR, sem álbum público.' },
      { name: 'Marcas', text: 'Fotografia de produto, espaço e equipe para comunicação.' },
      { name: 'Editorial', text: 'Projetos autorais e narrativas visuais sob medida.' },
    ],
    manifesto: 'Luz real, pessoas reais, tempo real. O resto é edição honesta.',
  },
  viewfinder: {
    open: 'Abrir visor (opcional)', close: 'Fechar visor', skip: 'Continuar sem câmera',
    disclaimer: 'Efeito visual — sua câmera não envia imagens, não grava e não identifica ninguém.',
    requesting: 'Solicitando permissão…', active: 'Visor local ativo. Nenhuma identidade foi verificada.',
    denied: 'Câmera indisponível ou negada. Tudo bem: continue com seu código.', off: 'Câmera desligada.',
  },
  quote: {
    title: 'Solicitar orçamento', name: 'Nome', contact: 'E-mail ou WhatsApp', kind: 'Tipo de trabalho', date: 'Data (se houver)', city: 'Cidade', context: 'Conte um pouco do projeto',
    consent: 'Autorizo o contato para responder a este pedido. Meus dados não serão usados para marketing.',
    send: 'Enviar pedido', sending: 'Enviando…', ok: 'Pedido recebido. Você terá resposta pelo contato informado.', error: 'Não foi possível enviar agora. Tente de novo em instantes.',
    kinds: [['retrato', 'Retratos'], ['evento', 'Eventos'], ['marca', 'Marcas'], ['editorial', 'Editorial'], ['outro', 'Outro']] as [QuoteKind, string][],
  },
  footer: { rights: 'Todos os direitos reservados.', privacy: 'Privacidade', lab: 'Laboratório — versão de desenvolvimento' },
  shell: { home: 'PHOTOGRAPHER SET — início', mainNav: 'Principal', categories: 'Categorias', carousel: 'carrossel', webglFallback: 'WebGL indisponível — pôster estático', process: 'Processo', back: 'Voltar' },
  notFound: { title: 'Página não encontrada', eyebrow: '404', heading: 'Fora de quadro.', back: 'Voltar ao início' },
  gaps: {
    footage: 'Filmagem live-action pendente (shots A–C)',
    photo: 'Estudo procedural de bokeh — não é fotografia do portfólio',
    portrait: 'Retrato de Pedro pendente (shot H)',
    copy: 'Texto a aprovar por Pedro',
  },
};

type Copy = typeof pt;

const en: Copy = {
  meta: { title: 'PHOTOGRAPHER SET™ — Pedro Masson · Authorial photography', description: 'Authorial photography by Pedro Masson. Portfolio, quotes and private access to your event photos.' },
  skip: 'Skip to content',
  nav: { work: 'Work', photographer: 'Photographer', myPhotos: 'My photos', quote: 'Get a quote', menu: 'Menu', close: 'Close', lang: 'PT', langLabel: 'Ler em português' },
  brand: { by: 'by Pedro Masson', powered: 'Powered by SET77 Labs' },
  ch01: { n: '01', label: 'The gaze', title: 'The moment never comes back.', explore: 'Explore the work', find: 'Find my photos' },
  ch02: {
    n: '02', label: 'Light', title: 'It all begins with light.',
    body: 'Before an image exists there is the path light travels: glass, aperture, focus. That path is where seeing becomes a photograph.',
    skip: 'Skip to portfolio',
    callouts: { front: 'Front group', iris: 'Aperture · 9 blades', rear: 'Rear group' },
  },
  ch03: { n: '03', label: 'The moment', title: 'One look. Endless stories.' },
  ch04: {
    n: '04', label: 'The archive', title: 'Selected work', intro: 'The archive opens by project. Only categories with own, authorised material appear here.',
    filters: ['Portraits', 'Events', 'Brands', 'Editorial'], curating: 'In curation', prev: 'Previous project', next: 'Next project', open: 'Open project', frames: 'Archive frames',
  },
  ch05: { n: '05', label: 'The story', title: 'Every story keeps its own rhythm.', cta: 'See the project' },
  ch06: { n: '06', label: 'The photographer', title: 'Pedro Masson.', subtitle: 'Photography that really happens.', body: 'Photographer from Araxá, Minas Gerais, Brazil. He photographs people, events and brands with controlled light and a quiet presence.' },
  ch07: { n: '07', label: 'Your shot', title: 'You were there. Find your shot.', body: 'Got a card with a QR or code during your session? It unlocks only the photos associated with you, once you confirm your account.', cta: 'Redeem my photos' },
  ch08: {
    n: '08', label: 'Next frame', title: 'Shall we make the next frame?', cta: 'Request a quote',
    services: [
      { name: 'Portraits', text: 'Individual and family sessions, studio or location.' },
      { name: 'Events', text: 'Coverage with private QR delivery, no public album.' },
      { name: 'Brands', text: 'Product, space and team photography for communication.' },
      { name: 'Editorial', text: 'Authorial projects and tailored visual narratives.' },
    ],
    manifesto: 'Real light, real people, real time. The rest is honest editing.',
  },
  viewfinder: {
    open: 'Open viewfinder (optional)', close: 'Close viewfinder', skip: 'Continue without camera',
    disclaimer: 'Visual effect — your camera sends no images, records nothing and identifies no one.',
    requesting: 'Requesting permission…', active: 'Local viewfinder on. No identity was verified.', denied: 'Camera unavailable or denied. That’s fine: continue with your code.', off: 'Camera off.',
  },
  quote: {
    title: 'Request a quote', name: 'Name', contact: 'Email or WhatsApp', kind: 'Type of work', date: 'Date (if any)', city: 'City', context: 'Tell us about the project',
    consent: 'I agree to be contacted about this request. My data will not be used for marketing.',
    send: 'Send request', sending: 'Sending…', ok: 'Request received. We will reply through the contact you gave.', error: 'Could not send right now. Please try again shortly.',
    kinds: [['retrato', 'Portraits'], ['evento', 'Events'], ['marca', 'Brands'], ['editorial', 'Editorial'], ['outro', 'Other']],
  },
  footer: { rights: 'All rights reserved.', privacy: 'Privacy', lab: 'Lab — development build' },
  shell: { home: 'PHOTOGRAPHER SET — home', mainNav: 'Main', categories: 'Categories', carousel: 'carousel', webglFallback: 'WebGL unavailable — static poster', process: 'Process', back: 'Back' },
  notFound: { title: 'Page not found', eyebrow: '404', heading: 'Out of frame.', back: 'Back to the start' },
  gaps: { footage: 'Live-action footage pending (shots A–C)', photo: 'Procedural bokeh study — not a portfolio photograph', portrait: 'Portrait of Pedro pending (shot H)', copy: 'Copy pending Pedro’s approval' },
};

export const copy: Record<Locale, Copy> = { pt, en };

/** Content gaps that block G2 / production (docs/08-ROADMAP.md). Rendered as visible labels. */
export const GAPS = [
  { id: 'footage-ABC', blocks: 'G2', note: 'Live-action Pedro + câmera (storyboard shots A–C); hoje: lente procedural autoral' },
  { id: 'hero-photo-E', blocks: 'G2', note: 'Fotografia hero real para o match-cut da lente (shot E); hoje: estudo procedural rotulado' },
  { id: 'portfolio', blocks: 'G2', note: 'Projetos reais autorizados para o arquivo; hoje só o projeto do próprio laboratório' },
  { id: 'portrait-H', blocks: 'G2', note: 'Retrato de Pedro (shot H)' },
  { id: 'bio-contacts', blocks: 'G6', note: 'Biografia, WhatsApp/Instagram/e-mail confirmados por Pedro' },
  { id: 'prices', blocks: 'G3', note: 'Tabela de preços aprovada (nenhum preço publicado)' },
] as const;
