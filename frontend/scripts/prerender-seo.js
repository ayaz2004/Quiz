// Runs after `vite build`. For every public page in src/config/seoPages.js it writes
// dist/<page>.html: the built index.html with that page's title, description,
// canonical URL, social tags and crawler text already in the HTML. Search engines and
// link previews (WhatsApp, Telegram, X) then see the right page without running
// JavaScript. It also writes dist/sitemap.xml from the same list.
//
// nginx must try "$uri.html" before falling back to index.html:
//   try_files $uri $uri.html $uri/ /index.html;

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SEO_PAGES } from '../src/config/seoPages.js';
import { SITE_NAME, SITE_URL, SUPPORT_EMAIL, withBrand } from '../src/config/site.js';

const dist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../dist');
const template = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');

const escapeHtml = (value) =>
  String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Replaces exactly one match; a missing tag fails the build instead of shipping wrong SEO
const replaceOnce = (html, pattern, replacement, what) => {
  const matches = html.match(new RegExp(pattern.source, 'g')) || [];
  if (matches.length !== 1) throw new Error(`prerender-seo: expected one ${what} in index.html, found ${matches.length}`);
  return html.replace(pattern, replacement);
};

const setMeta = (html, attr, name, value) =>
  replaceOnce(
    html,
    new RegExp(`(<meta\\s+${attr}="${name}"\\s+content=")[^"]*(")`),
    `$1${escapeHtml(value)}$2`,
    `<meta ${attr}="${name}">`
  );

const render = (pagePath, page) => {
  const url = `${SITE_URL}${pagePath}`;
  const title = withBrand(page.title);
  let html = template;
  html = replaceOnce(html, /<title>[^<]*<\/title>/, `<title>${escapeHtml(title)}</title>`, '<title>');
  html = setMeta(html, 'name', 'description', page.description);
  html = setMeta(html, 'property', 'og:title', title);
  html = setMeta(html, 'property', 'og:description', page.description);
  html = setMeta(html, 'property', 'og:url', url);
  html = setMeta(html, 'name', 'twitter:title', title);
  html = setMeta(html, 'name', 'twitter:description', page.description);
  html = replaceOnce(
    html,
    /(<link\s+rel="canonical"\s+href=")[^"]*(")/,
    `$1${escapeHtml(url)}$2`,
    'canonical link'
  );
  html = replaceOnce(
    html,
    /<!--page-intro-->[\s\S]*?<!--\/page-intro-->/,
    `<!--page-intro-->\n        <h1>${escapeHtml(page.heading)}</h1>\n        <p>${escapeHtml(page.summary)}</p>\n        <!--/page-intro-->`,
    'page-intro block'
  );
  return html;
};

const today = new Date().toISOString().slice(0, 10);
const sitemapEntries = [];

for (const [pagePath, page] of Object.entries(SEO_PAGES)) {
  const file = pagePath === '/' ? 'index.html' : `${pagePath.slice(1)}.html`;
  fs.writeFileSync(path.join(dist, file), render(pagePath, page));
  sitemapEntries.push(
    `  <url>\n    <loc>${SITE_URL}${pagePath}</loc>\n    <lastmod>${today}</lastmod>\n` +
      `    <changefreq>${page.changefreq}</changefreq>\n    <priority>${page.priority}</priority>\n  </url>`
  );
}

fs.writeFileSync(
  path.join(dist, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapEntries.join('\n')}\n</urlset>\n`
);

// llms.txt (llmstxt.org): a plain summary of the site for AI assistants such as ChatGPT and Claude
const llmsLinks = Object.entries(SEO_PAGES)
  .map(([pagePath, page]) => `- [${withBrand(page.title)}](${SITE_URL}${pagePath}): ${page.description}`)
  .join('\n');
fs.writeFileSync(
  path.join(dist, 'llms.txt'),
  `# ${SITE_NAME}\n\n> ${SEO_PAGES['/'].description}\n\n` +
    `${SITE_NAME} (${SITE_URL}) helps students prepare for the Jamia Millia Islamia (JMI) and Aligarh Muslim University (AMU) entrance exams. ` +
    `It has subject-wise previous year question (PYQ) quizzes, timed mock tests with negative marking where the exam uses it, ` +
    `JMI result and syllabus updates, open scholarships and a question board for admission doubts.\n\n` +
    `## Pages\n\n${llmsLinks}\n\n## Contact\n\n- Email: ${SUPPORT_EMAIL}\n`
);

console.log(`prerender-seo: wrote ${Object.keys(SEO_PAGES).length} pages, sitemap.xml and llms.txt`);
