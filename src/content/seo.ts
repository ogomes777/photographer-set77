/**
 * Public, indexable routes and their metadata — one source for the runtime <head> (useDocumentMeta)
 * and the post-build prerender (scripts/prerender.ts). Private routes are never listed here.
 * Facts in structured data are limited to what the copy already states; nothing is invented
 * (no address, phone, social profiles, prices or ratings until Pedro approves them).
 */
import { copy, type Locale } from './copy.ts';
import { PROJECTS } from './projects.ts';

export const LOCALES: Locale[] = ['pt', 'en'];
export const HTML_LANG: Record<Locale, string> = { pt: 'pt-BR', en: 'en' };
export const OG_LOCALE: Record<Locale, string> = { pt: 'pt_BR', en: 'en_US' };
export const OG_IMAGE = '/og/lens-1200x630.png';

/** Locale-prefixed path: pt is unprefixed, en lives under /en. */
export function localePath(locale: Locale, path: string): string {
  if (locale === 'pt') return path;
  return path === '/' ? '/en' : `/en${path}`;
}

export interface PublicRoute {
  /** unprefixed path, e.g. "/" or "/projetos/laboratorio-optico" */
  path: string;
  title: Record<Locale, string>;
  description: Record<Locale, string>;
  kind: 'home' | 'project';
}

export function publicRoutes(): PublicRoute[] {
  const home: PublicRoute = {
    path: '/',
    kind: 'home',
    title: { pt: copy.pt.meta.title, en: copy.en.meta.title },
    description: { pt: copy.pt.meta.description, en: copy.en.meta.description },
  };
  const projects = PROJECTS.filter((p) => p.status === 'published').map<PublicRoute>((p) => ({
    path: `/projetos/${p.slug}`,
    kind: 'project',
    title: { pt: `${p.title.pt} — PHOTOGRAPHER SET™`, en: `${p.title.en} — PHOTOGRAPHER SET™` },
    description: { pt: p.summary.pt, en: p.summary.en },
  }));
  return [home, ...projects];
}

/** schema.org JSON-LD for a route. Only stated facts: the site, its author's name, the page. */
export function structuredData(route: PublicRoute, locale: Locale, origin: string) {
  const url = origin + localePath(locale, route.path);
  const site = origin + localePath(locale, '/');
  const person = { '@type': 'Person', '@id': `${origin}/#pedro-masson`, name: 'Pedro Masson', jobTitle: locale === 'pt' ? 'Fotógrafo' : 'Photographer' };
  const graph: Record<string, unknown>[] = [
    { '@type': 'WebSite', '@id': `${site}#website`, url: site, name: 'PHOTOGRAPHER SET™', inLanguage: HTML_LANG[locale], publisher: { '@id': person['@id'] } },
    person,
  ];
  graph.push(route.kind === 'project'
    ? { '@type': 'CreativeWork', '@id': `${url}#work`, url, name: route.title[locale].replace(/ — PHOTOGRAPHER SET™$/, ''), description: route.description[locale], inLanguage: HTML_LANG[locale], author: { '@id': person['@id'] }, isPartOf: { '@id': `${site}#website` } }
    : { '@type': 'WebPage', '@id': `${url}#page`, url, name: route.title[locale], description: route.description[locale], inLanguage: HTML_LANG[locale], about: { '@id': person['@id'] }, isPartOf: { '@id': `${site}#website` } });
  return { '@context': 'https://schema.org', '@graph': graph };
}
