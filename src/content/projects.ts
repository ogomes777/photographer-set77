/**
 * Public project catalogue. Only projects with own, authorised media may be listed (docs/07).
 * Today there is exactly one real project: the making of this lab. Category slots without
 * approved material are rendered as "em curadoria" — never as fake portfolio entries.
 */
export interface Project {
  slug: string;
  status: 'published' | 'curating';
  category: string;
  year?: number;
  title: { pt: string; en: string };
  summary: { pt: string; en: string };
  credits?: string;
  rights?: string;
}

export const PROJECTS: Project[] = [
  {
    slug: 'laboratorio-optico',
    status: 'published',
    category: 'Lab',
    year: 2026,
    title: { pt: 'Laboratório óptico', en: 'Optical lab' },
    summary: {
      pt: 'Como a lente procedural deste site foi construída: sete elementos de vidro, um diafragma de nove lâminas e um único eixo de luz que vira fotografia.',
      en: 'How this site’s procedural lens was built: seven glass elements, a nine-blade iris and a single axis of light that becomes a photograph.',
    },
    credits: 'Direção: Pedro Masson (a confirmar) · Engenharia: SET77 Labs',
    rights: 'Renderizações geradas pelo próprio código do projeto (src/features/story/optics). Sem ativos de terceiros.',
  },
  { slug: 'retratos', status: 'curating', category: 'Retratos', title: { pt: 'Retratos', en: 'Portraits' }, summary: { pt: '', en: '' } },
  { slug: 'eventos', status: 'curating', category: 'Eventos', title: { pt: 'Eventos', en: 'Events' }, summary: { pt: '', en: '' } },
  { slug: 'marcas', status: 'curating', category: 'Marcas', title: { pt: 'Marcas', en: 'Brands' }, summary: { pt: '', en: '' } },
  { slug: 'editorial', status: 'curating', category: 'Editorial', title: { pt: 'Editorial', en: 'Editorial' }, summary: { pt: '', en: '' } },
];
export const projectBySlug = (slug: string) => PROJECTS.find((p) => p.slug === slug && p.status === 'published');
