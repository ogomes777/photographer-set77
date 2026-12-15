import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { copy } from '../../src/content/copy.ts';
import { privateCopy } from '../../src/content/private-copy.ts';
import { localePath, publicRoutes, structuredData } from '../../src/content/seo.ts';
import { headFor, normalizeOrigin, renderRoute, sitemapXml } from '../../scripts/seo-render.ts';

const template = readFileSync('index.html', 'utf8');
const routes = publicRoutes();

/** every leaf string in an object, with its key path */
function leaves(v: unknown, path = ''): [string, string][] {
  if (typeof v === 'string') return [[path, v]];
  if (Array.isArray(v)) return v.flatMap((x, i) => leaves(x, `${path}[${i}]`));
  if (v && typeof v === 'object') return Object.entries(v).flatMap(([k, x]) => leaves(x, path ? `${path}.${k}` : k));
  return [];
}

describe('i18n copy', () => {
  for (const [name, pt, en] of [['site', copy.pt, copy.en], ['private', privateCopy.pt, privateCopy.en]] as const) {
    it(`${name}: pt and en have the same keys and no empty strings`, () => {
      const p = leaves(pt), e = leaves(en);
      expect(e.map(([k]) => k)).toEqual(p.map(([k]) => k));
      for (const [k, s] of [...p, ...e]) expect(s.trim(), k).not.toBe('');
    });
    it(`${name}: en has no Portuguese left behind`, () => {
      // proper nouns allowed; anything else with PT diacritics or common PT words is a leak
      const allowed = /Araxá|Minas Gerais|português|retrato|evento|marca|outro/g;
      for (const [k, s] of leaves(en)) {
        expect(s.replace(allowed, ''), k).not.toMatch(/[ãõçáéíóúâêô]|\b(você|para|fotos|não|com|sua|seu)\b/i);
      }
    });
  }
  it('quote kinds share the server values in both locales', () => {
    expect(copy.en.quote.kinds.map(([v]) => v)).toEqual(copy.pt.quote.kinds.map(([v]) => v));
    expect(copy.pt.quote.kinds.map(([v]) => v)).toEqual(['retrato', 'evento', 'marca', 'editorial', 'outro']);
  });
});

describe('prerender', () => {
  it('lists only published public routes, never private ones', () => {
    expect(routes.map((r) => r.path)).toEqual(['/', '/projetos/laboratorio-optico']);
    for (const r of routes) expect(r.path).not.toMatch(/resgatar|entrar|minhas-fotos|pedido|admin/);
  });

  it('origin must be a real https origin; none means none', () => {
    expect(normalizeOrigin(undefined)).toBeNull();
    expect(normalizeOrigin('https://example.test/')).toBe('https://example.test');
    expect(() => normalizeOrigin('http://example.test')).toThrow();
    expect(() => normalizeOrigin('https://example.test/base')).toThrow();
  });

  it('without an origin: localized title/lang, no absolute URLs or JSON-LD', () => {
    const html = renderRoute(template, routes[0]!, 'en', null, routes);
    expect(html).toContain('<html lang="en"');
    expect(html).toContain(`<title>${copy.en.meta.title}</title>`);
    expect(html).not.toMatch(/rel="canonical"|rel="alternate" hreflang|og:url|og:image"|ld\+json/);
    expect(html.match(/<title>/g)).toHaveLength(1);
    expect(html).toContain('<noscript><main');
  });

  it('with an origin: canonical, reciprocal hreflang, OG image and JSON-LD', () => {
    const o = 'https://example.test';
    const r = routes[1]!;
    const pt = headFor(r, 'pt', o), en = headFor(r, 'en', o);
    expect(pt).toContain(`<link rel="canonical" href="${o}/projetos/laboratorio-optico" />`);
    expect(en).toContain(`<link rel="canonical" href="${o}/en/projetos/laboratorio-optico" />`);
    for (const h of [pt, en]) {
      expect(h).toContain(`hreflang="pt-BR" href="${o}/projetos/laboratorio-optico"`);
      expect(h).toContain(`hreflang="en" href="${o}/en/projetos/laboratorio-optico"`);
      expect(h).toContain(`hreflang="x-default" href="${o}/projetos/laboratorio-optico"`);
      expect(h).toContain(`content="${o}/og/lens-1200x630.png"`);
    }
    const ld = JSON.stringify(structuredData(r, 'en', o));
    expect(ld).toContain('"Pedro Masson"');
    expect(ld).not.toMatch(/address|telephone|sameAs|aggregateRating|offers|price/);
  });

  it('escapes content and cannot break out of the JSON-LD script', () => {
    const evil = { ...routes[0]!, title: { pt: '</script><script>alert(1)</script>"', en: 'x' }, description: { pt: '<b>"&', en: 'x' } };
    const h = headFor(evil, 'pt', 'https://example.test');
    expect(h).not.toContain('</script><script>');
    expect(h).toContain('&lt;b&gt;&quot;&amp;');
  });

  it('sitemap lists every public route in both locales with alternates', () => {
    const xml = sitemapXml(routes, 'https://example.test');
    for (const r of routes) for (const l of ['pt', 'en'] as const) expect(xml).toContain(`<loc>https://example.test${localePath(l, r.path)}</loc>`);
    expect(xml).not.toMatch(/minhas-fotos|resgatar|admin/);
  });
});
