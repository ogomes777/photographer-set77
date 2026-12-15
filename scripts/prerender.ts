/**
 * Post-build prerender: writes one HTML entry per public route × locale (correct lang, title,
 * description, OG, and — when SITE_ORIGIN is configured — canonical, hreflang, JSON-LD, sitemap.xml).
 * The SPA still boots from the same bundle; this only fixes what crawlers and link previews read
 * before JavaScript runs. Usage: SITE_ORIGIN=https://<real-domain> node … scripts/prerender.ts [distDir]
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import sharp from 'sharp';
import { LOCALES, OG_IMAGE, localePath, publicRoutes } from '../src/content/seo.ts';
import { normalizeOrigin, ogSvg, renderRoute, sitemapXml } from './seo-render.ts';

const dist = process.argv[2] ?? 'dist';
const origin = normalizeOrigin(process.env.SITE_ORIGIN);
const template = await readFile(join(dist, 'index.html'), 'utf8');
const routes = publicRoutes();
const written: string[] = [];

for (const route of routes) {
  for (const locale of LOCALES) {
    const path = localePath(locale, route.path);
    const file = path === '/' ? join(dist, 'index.html') : join(dist, path, 'index.html');
    await mkdir(join(file, '..'), { recursive: true });
    await writeFile(file, renderRoute(template, route, locale, origin, routes));
    written.push(path);
  }
}

await mkdir(join(dist, 'og'), { recursive: true });
await sharp(Buffer.from(ogSvg())).png({ compressionLevel: 9 }).toFile(join(dist, OG_IMAGE));

const robots = (await readFile(join(dist, 'robots.txt'), 'utf8')).replace(/\n*Sitemap:.*\n?/g, '').trimEnd();
if (origin) {
  await writeFile(join(dist, 'sitemap.xml'), sitemapXml(routes, origin));
  await writeFile(join(dist, 'robots.txt'), `${robots}\n\nSitemap: ${origin}/sitemap.xml\n`);
}

console.log(`prerendered ${written.length} entries: ${written.join(', ')}`);
if (!origin) console.warn('SITE_ORIGIN not set: canonical, hreflang, og:url/og:image, JSON-LD and sitemap.xml were NOT emitted (no domain is assumed).');
