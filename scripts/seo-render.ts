/**
 * Pure helpers for the post-build prerender (scripts/prerender.ts). Unit-tested in tests/server/seo.test.ts.
 * The SPA template carries markers: <!--seo:head-->…<!--/seo:head--> and <!--seo:noscript-->…<!--/seo:noscript-->.
 * Absolute URLs (canonical, hreflang, og:url/og:image, sitemap, JSON-LD) are emitted only when the real
 * public origin is configured — a domain is never invented.
 */
import { copy, type Locale } from '../src/content/copy.ts';
import { HTML_LANG, LOCALES, OG_IMAGE, OG_LOCALE, localePath, structuredData, type PublicRoute } from '../src/content/seo.ts';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
/** JSON for an inline <script>: no "</script" or "<!--" break-out. */
const jsonForScript = (v: unknown) => JSON.stringify(v).replace(/</g, '\\u003c');

export function normalizeOrigin(raw: string | undefined): string | null {
  if (!raw) return null;
  let u: URL;
  try { u = new URL(raw); } catch { throw new Error(`SITE_ORIGIN is not a URL: ${raw}`); }
  if (u.protocol !== 'https:' && !['localhost', '127.0.0.1'].includes(u.hostname)) throw new Error('SITE_ORIGIN must be https');
  if (u.pathname !== '/' || u.search || u.hash) throw new Error('SITE_ORIGIN must be an origin only (no path)');
  return u.origin;
}

export function headFor(route: PublicRoute, locale: Locale, origin: string | null): string {
  const title = route.title[locale], description = route.description[locale];
  const lines = [
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(description)}" />`,
    `<meta name="robots" content="index, follow" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="PHOTOGRAPHER SET™" />`,
    `<meta property="og:title" content="${esc(title)}" />`,
    `<meta property="og:description" content="${esc(description)}" />`,
    `<meta property="og:locale" content="${OG_LOCALE[locale]}" />`,
    ...LOCALES.filter((l) => l !== locale).map((l) => `<meta property="og:locale:alternate" content="${OG_LOCALE[l]}" />`),
    `<meta name="twitter:card" content="${origin ? 'summary_large_image' : 'summary'}" />`,
  ];
  if (origin) {
    const url = origin + localePath(locale, route.path);
    lines.push(
      `<link rel="canonical" href="${esc(url)}" />`,
      ...LOCALES.map((l) => `<link rel="alternate" hreflang="${HTML_LANG[l]}" href="${esc(origin + localePath(l, route.path))}" />`),
      `<link rel="alternate" hreflang="x-default" href="${esc(origin + localePath('pt', route.path))}" />`,
      `<meta property="og:url" content="${esc(url)}" />`,
      `<meta property="og:image" content="${esc(origin + OG_IMAGE)}" />`,
      `<meta property="og:image:width" content="1200" />`,
      `<meta property="og:image:height" content="630" />`,
      `<meta property="og:image:alt" content="${esc(locale === 'pt' ? 'Ilustração vetorial da lente do PHOTOGRAPHER SET' : 'Vector illustration of the PHOTOGRAPHER SET lens')}" />`,
      `<script type="application/ld+json">${jsonForScript(structuredData(route, locale, origin))}</script>`,
    );
  }
  return lines.join('\n    ');
}

/** Crawler- and no-JS-readable summary of the route (real copy only). */
export function noscriptFor(route: PublicRoute, locale: Locale, all: PublicRoute[]): string {
  const t = copy[locale];
  const links = all.filter((r) => r.kind === 'project').map((r) => `<li><a href="${esc(localePath(locale, r.path))}">${esc(r.title[locale].replace(/ — PHOTOGRAPHER SET™$/, ''))}</a></li>`);
  const other: Locale = locale === 'pt' ? 'en' : 'pt';
  return [
    `<main style="padding:24px;font-family:system-ui;max-width:60ch">`,
    `<h1>${esc(route.title[locale])}</h1>`,
    `<p>${esc(route.description[locale])}</p>`,
    route.kind === 'home' ? `<h2>${esc(t.ch04.title)}</h2><ul>${links.join('')}</ul><h2>${esc(t.ch08.title)}</h2><ul>${t.ch08.services.map((s) => `<li><strong>${esc(s.name)}</strong> — ${esc(s.text)}</li>`).join('')}</ul>` : '',
    `<p><a href="${esc(localePath(other, route.path))}" hreflang="${HTML_LANG[other]}">${esc(t.nav.langLabel)}</a></p>`,
    `</main>`,
  ].join('');
}

export function renderRoute(template: string, route: PublicRoute, locale: Locale, origin: string | null, all: PublicRoute[]): string {
  const head = /<!--seo:head-->[\s\S]*?<!--\/seo:head-->/;
  const nos = /<!--seo:noscript-->[\s\S]*?<!--\/seo:noscript-->/;
  if (!head.test(template) || !nos.test(template)) throw new Error('index.html is missing the seo markers');
  return template
    .replace(/<html lang="[^"]*"/, `<html lang="${HTML_LANG[locale]}"`)
    .replace(head, () => `<!--seo:head-->\n    ${headFor(route, locale, origin)}\n    <!--/seo:head-->`)
    .replace(nos, () => `<!--seo:noscript--><noscript>${noscriptFor(route, locale, all)}</noscript><!--/seo:noscript-->`);
}

export function sitemapXml(routes: PublicRoute[], origin: string): string {
  const urls = routes.flatMap((r) => LOCALES.map((l) => [
    '  <url>',
    `    <loc>${esc(origin + localePath(l, r.path))}</loc>`,
    ...LOCALES.map((a) => `    <xhtml:link rel="alternate" hreflang="${HTML_LANG[a]}" href="${esc(origin + localePath(a, r.path))}" />`),
    '  </url>',
  ].join('\n')));
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`;
}

/** Text-free 1200×630 social card: the same authored lens as LensPoster, on the site's ink. */
export function ogSvg(): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <radialGradient id="bg" cx="50%" cy="50%" r="70%"><stop offset="0" stop-color="#1c0b0e"/><stop offset="0.6" stop-color="#070708"/></radialGradient>
    <radialGradient id="glass" cx="42%" cy="38%" r="62%"><stop offset="0" stop-color="#3b3f4a"/><stop offset="0.35" stop-color="#14161c"/><stop offset="0.7" stop-color="#09090b"/><stop offset="1" stop-color="#1c0b0e"/></radialGradient>
    <radialGradient id="coat" cx="66%" cy="70%" r="40%"><stop offset="0" stop-color="#b61f2c" stop-opacity="0.55"/><stop offset="1" stop-color="#b61f2c" stop-opacity="0"/></radialGradient>
    <linearGradient id="rim" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3a3a3f"/><stop offset="0.5" stop-color="#101012"/><stop offset="1" stop-color="#2a2a2e"/></linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#bg)"/>
  <g transform="translate(600 315) scale(1.3) translate(-200 -200)">
    <circle cx="200" cy="200" r="196" fill="url(#rim)"/>
    <circle cx="200" cy="200" r="178" fill="#0d0d10" stroke="#2b2b30"/>
    <circle cx="200" cy="200" r="150" fill="url(#glass)"/>
    <circle cx="200" cy="200" r="150" fill="url(#coat)"/>
    <circle cx="200" cy="200" r="104" fill="none" stroke="#efede8" stroke-opacity="0.06" stroke-width="2"/>
    <circle cx="200" cy="200" r="62" fill="none" stroke="#efede8" stroke-opacity="0.05" stroke-width="2"/>
    <path d="M118 128 C150 98 196 92 232 104" stroke="#efede8" stroke-opacity="0.55" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M128 150 C146 136 160 130 176 127" stroke="#efede8" stroke-opacity="0.25" stroke-width="3" fill="none" stroke-linecap="round"/>
    <circle cx="200" cy="200" r="186" fill="none" stroke="#b61f2c" stroke-opacity="0.8" stroke-width="1.5"/>
  </g>
</svg>`;
}
