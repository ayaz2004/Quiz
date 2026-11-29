// Builds the Unistia brand kit: SVG sources in brand/svg, PNG exports in brand/png,
// and the web icons in frontend/public. PNGs are rendered with headless Chrome or Edge.
//
//   node brand/build-brand.mjs

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const svgDir = path.join(here, 'svg');
const pngDir = path.join(here, 'png');
const publicDir = path.resolve(here, '../frontend/public');
fs.mkdirSync(svgDir, { recursive: true });
fs.mkdirSync(pngDir, { recursive: true });

export const COLORS = {
  green: '#1f5a45',
  greenDark: '#123629',
  gold: '#d6ad5c',
  goldLight: '#ecd08f',
  cream: '#f7f1e3',
};

// The mark: an arched doorway (the university) with a star above an open book.
// Drawn on a 512 x 512 grid and kept inside the 80% maskable safe zone.
const mark = (color) => `
  <g fill="none" stroke="${color}" stroke-width="24" stroke-linecap="round" stroke-linejoin="round">
    <path d="M150 410 V252 C150 184 200 142 256 100 C312 142 362 184 362 252 V410"/>
    <path d="M128 410 H384"/>
  </g>
  <g fill="${color}">
    <polygon points="235,194 277,194 277,236 235,236"/>
    <polygon points="256,185 286,215 256,245 226,215"/>
    <path d="M249 318 C228 299 206 292 184 296 V373 C206 369 228 373 249 389 Z"/>
    <path d="M263 318 C284 299 306 292 328 296 V373 C306 369 284 373 263 389 Z"/>
  </g>`;

const gradient = `
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${COLORS.green}"/>
      <stop offset="1" stop-color="${COLORS.greenDark}"/>
    </linearGradient>
    <linearGradient id="gold" gradientUnits="userSpaceOnUse" x1="0" y1="90" x2="0" y2="420">
      <stop offset="0" stop-color="${COLORS.goldLight}"/>
      <stop offset="1" stop-color="${COLORS.gold}"/>
    </linearGradient>
  </defs>`;

const svg = (w, h, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}\n</svg>\n`;

const WORDMARK_FONT = `font-family="Georgia, 'Times New Roman', serif" font-weight="700"`;

const files = {
  // App icon with rounded corners (favicon, header logo, app icons)
  'unistia-icon.svg': svg(512, 512, `${gradient}
  <rect width="512" height="512" rx="112" fill="url(#bg)"/>${mark('url(#gold)')}`),

  // Full-bleed square for Android maskable icons and social avatars
  'unistia-icon-square.svg': svg(512, 512, `${gradient}
  <rect width="512" height="512" fill="url(#bg)"/>${mark('url(#gold)')}`),

  // Mark only, transparent background
  'unistia-mark-gold.svg': svg(512, 512, `${gradient}${mark('url(#gold)')}`),
  'unistia-mark-green.svg': svg(512, 512, mark(COLORS.green)),
  'unistia-mark-white.svg': svg(512, 512, mark('#ffffff')),

  // Icon + wordmark side by side, for light backgrounds
  'unistia-logo-horizontal.svg': svg(1240, 400, `${gradient}
  <g transform="translate(24 24) scale(0.6875)">
    <rect width="512" height="512" rx="112" fill="url(#bg)"/>${mark('url(#gold)')}
  </g>
  <text x="420" y="262" ${WORDMARK_FONT} font-size="200" fill="${COLORS.green}">unistia</text>`),

  // Icon + wordmark side by side, for dark backgrounds
  'unistia-logo-horizontal-dark.svg': svg(1240, 400, `${gradient}
  <rect width="1240" height="400" fill="url(#bg)"/>
  <g transform="translate(40 40) scale(0.625)">${mark('url(#gold)')}</g>
  <text x="400" y="262" ${WORDMARK_FONT} font-size="200" fill="url(#gold)">unistia</text>`),

  // Stacked logo on green, for profile pictures, posters and the app splash
  'unistia-logo-stacked.svg': svg(1024, 1024, `${gradient}
  <rect width="1024" height="1024" fill="url(#bg)"/>
  <g transform="translate(232 120) scale(1.09375)">${mark('url(#gold)')}</g>
  <text x="512" y="820" text-anchor="middle" ${WORDMARK_FONT} font-size="190" fill="url(#gold)">unistia</text>`),

  // Social preview card (Open Graph / Twitter)
  'og-image.svg': svg(1200, 630, `${gradient}
  <rect width="1200" height="630" fill="url(#bg)"/>
  <rect x="24" y="24" width="1152" height="582" rx="28" fill="none" stroke="${COLORS.gold}" stroke-opacity="0.35" stroke-width="2"/>
  <g transform="translate(70 95) scale(0.86)">${mark('url(#gold)')}</g>
  <text x="560" y="285" ${WORDMARK_FONT} font-size="150" fill="url(#gold)">unistia</text>
  <text x="566" y="365" font-family="'Segoe UI', Arial, sans-serif" font-size="36" font-weight="600" fill="${COLORS.cream}">JMI &amp; AMU entrance preparation</text>
  <text x="566" y="425" font-family="'Segoe UI', Arial, sans-serif" font-size="30" fill="${COLORS.cream}" fill-opacity="0.8">PYQs · Mock tests · Results · Scholarships</text>
  <text x="566" y="520" font-family="'Segoe UI', Arial, sans-serif" font-size="30" font-weight="600" fill="${COLORS.gold}">unistia.com</text>`),
};

for (const [name, content] of Object.entries(files)) fs.writeFileSync(path.join(svgDir, name), content);

// ---- PNG rendering with a headless browser ----
const browsers = [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
];
const browser = browsers.find((b) => fs.existsSync(b));
if (!browser) throw new Error('build-brand: no Chrome or Edge found to render PNGs');

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'unistia-brand-'));
const render = (svgName, outPath, width, height) => {
  const page = path.join(tmp, `${path.basename(outPath)}.html`);
  const src = fs.readFileSync(path.join(svgDir, svgName), 'utf8');
  fs.writeFileSync(
    page,
    `<!doctype html><html><head><style>html,body{margin:0;background:transparent}svg{display:block;width:${width}px;height:${height}px}</style></head><body>${src}</body></html>`
  );
  execFileSync(browser, [
    '--headless=new',
    '--disable-gpu',
    '--hide-scrollbars',
    '--force-device-scale-factor=1',
    '--default-background-color=00000000',
    `--window-size=${width},${height}`,
    `--screenshot=${outPath}`,
    `file:///${page.replace(/\\/g, '/')}`,
  ], { stdio: 'ignore' });
  if (!fs.existsSync(outPath)) throw new Error(`build-brand: failed to render ${outPath}`);
};

const exports = [
  ['unistia-icon.svg', 'unistia-icon-1024.png', 1024, 1024],
  ['unistia-icon.svg', 'unistia-icon-512.png', 512, 512],
  ['unistia-icon-square.svg', 'unistia-icon-square-1024.png', 1024, 1024],
  ['unistia-mark-gold.svg', 'unistia-mark-gold-1024.png', 1024, 1024],
  ['unistia-mark-green.svg', 'unistia-mark-green-1024.png', 1024, 1024],
  ['unistia-mark-white.svg', 'unistia-mark-white-1024.png', 1024, 1024],
  ['unistia-logo-horizontal.svg', 'unistia-logo-horizontal.png', 1240, 400],
  ['unistia-logo-horizontal-dark.svg', 'unistia-logo-horizontal-dark.png', 1240, 400],
  ['unistia-logo-stacked.svg', 'unistia-logo-stacked.png', 1024, 1024],
  ['og-image.svg', 'og-image.png', 1200, 630],
];
for (const [svgName, out, w, h] of exports) render(svgName, path.join(pngDir, out), w, h);

// ---- Web icons ----
const web = [
  ['unistia-icon.svg', 'favicon-48.png', 48, 48],
  ['unistia-icon-square.svg', 'apple-touch-icon.png', 180, 180],
  ['unistia-icon.svg', 'icon-192.png', 192, 192],
  ['unistia-icon.svg', 'icon-512.png', 512, 512],
  ['unistia-icon-square.svg', 'icon-maskable-512.png', 512, 512],
  ['og-image.svg', 'og-image.png', 1200, 630],
];
for (const [svgName, out, w, h] of web) render(svgName, path.join(publicDir, out), w, h);
fs.copyFileSync(path.join(svgDir, 'unistia-icon.svg'), path.join(publicDir, 'favicon.svg'));
fs.copyFileSync(path.join(svgDir, 'unistia-logo-horizontal.svg'), path.join(publicDir, 'logo.svg'));

fs.rmSync(tmp, { recursive: true, force: true });
console.log(`build-brand: wrote ${Object.keys(files).length} SVGs, ${exports.length} brand PNGs and ${web.length} web icons`);
