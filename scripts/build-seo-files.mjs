// scripts/build-seo-files.mjs
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const root = process.cwd();
const rawSiteUrl =
  process.env.VITE_SITE_URL || 'https://sanatan-gyan-kosh.pages.dev';
const siteUrl = rawSiteUrl.replace(/\/+$/, '');
const lastMod = new Date().toISOString().split('T')[0];

async function main() {
  const currUrl = pathToFileURL(path.join(root, 'src/data/curriculum.js')).href;
  const { CURRICULUM } = await import(currUrl);

  const staticRoutes = [
    { loc: '/', changefreq: 'daily', priority: '1.0' },
    { loc: '/panchang', changefreq: 'daily', priority: '0.95' },
    { loc: '/kundali', changefreq: 'weekly', priority: '0.95' },
    { loc: '/explore', changefreq: 'weekly', priority: '0.9' },
  ];

  const chapterRoutes = [];
  for (const part of CURRICULUM || []) {
    for (const sub of part.subparts || []) {
      chapterRoutes.push({
        loc: `/gyan/${sub.id}`,
        changefreq: 'monthly',
        priority: '0.8',
      });
    }
  }

  const allRoutes = [...staticRoutes, ...chapterRoutes];

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...allRoutes.map(
      (r) => `  <url>
    <loc>${siteUrl}${r.loc}</loc>
    <lastmod>${lastMod}</lastmod>
    <changefreq>${r.changefreq}</changefreq>
    <priority>${r.priority}</priority>
  </url>`
    ),
    '</urlset>',
    '',
  ].join('\n');

  const robots = [
    'User-agent: *',
    'Allow: /',
    '',
    `Sitemap: ${siteUrl}/sitemap.xml`,
    '',
  ].join('\n');

  fs.writeFileSync(path.join(root, 'public', 'sitemap.xml'), xml, 'utf8');
  fs.writeFileSync(path.join(root, 'public', 'robots.txt'), robots, 'utf8');

  console.log(
    `✓ Generated public/sitemap.xml (${allRoutes.length} URLs) & public/robots.txt for ${siteUrl}`
  );
}

main().catch((err) => {
  console.error('✗ Failed to build SEO files:', err);
  process.exit(1);
});