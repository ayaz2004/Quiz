// Builds every Unistia icon from the designer files in brand/source:
// the website icons in frontend/public, and the Flutter app's launcher icons
// (Android, iOS, macOS, Windows, web) and in-app brand assets.
// PNGs are rendered with headless Chrome or Edge.
//
//   node brand/build-brand.mjs                  # app at ../jmi_quiz if present
//   node brand/build-brand.mjs --app <path>     # app somewhere else
//   node brand/build-brand.mjs --no-app         # website only

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const src = path.join(here, 'source');
const publicDir = path.resolve(here, '../frontend/public');

const args = process.argv.slice(2);
const appArg = args.includes('--app') ? args[args.indexOf('--app') + 1] : null;
const appDir = args.includes('--no-app')
  ? null
  : path.resolve(appArg ?? path.join(here, '../../jmi_quiz'));
if (appDir && !fs.existsSync(path.join(appDir, 'pubspec.yaml'))) {
  if (appArg) throw new Error(`build-brand: no Flutter app at ${appDir}`);
}
const hasApp = appDir && fs.existsSync(path.join(appDir, 'pubspec.yaml'));

export const COLORS = {
  green: '#1F5A45',
  mint: '#8DBFA6',
  gold: '#E3C78A',
  cream: '#FBF7EF',
};

// ---- Sources ----
const APP_ICON = path.join(src, 'app-icon-1024.png'); // mark + UNISTIA, square, full bleed
const FAVICON_SVG = path.join(src, 'favicon.svg'); // bigger mark, for small sizes
const MARK_ROUNDED = path.join(src, 'unistia-icon.svg'); // mark on a rounded square
const LOGO_LIGHT = path.join(src, 'unistia-custom-logo-light.svg');
const LOGO_DARK = path.join(src, 'unistia-custom-logo-dark.svg');

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'unistia-brand-'));

// The mark alone on a transparent background (the rounded square removed),
// for the Android themed (monochrome) icon.
const markOnly = path.join(tmp, 'mark-only.svg');
fs.writeFileSync(
  markOnly,
  fs.readFileSync(MARK_ROUNDED, 'utf8').replace(/<rect[^>]*\/>/, '').replace(/<metadata>[\s\S]*?<\/metadata>/, '')
);

// ---- Rendering with a headless browser ----
const browsers = [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
];
const browser = browsers.find((b) => fs.existsSync(b));
if (!browser) throw new Error('build-brand: no Chrome or Edge found to render PNGs');

const url = (file) => pathToFileURL(file).href;
let count = 0;

/**
 * Renders [file] (PNG or SVG) into a width x height PNG at [out].
 * scale: share of the canvas the image takes, centred. bg: canvas colour
 * (transparent when unset). radius: corner radius of the image, as a share.
 * white: paint every visible pixel white (monochrome icons).
 */
const draw = (file, out, width, height = width, { scale = 1, bg, radius = 0, white = false } = {}) => {
  fs.mkdirSync(path.dirname(out), { recursive: true });
  const page = path.join(tmp, `p${count}.html`);
  const w = Math.round(width * scale);
  const h = Math.round(height * scale);
  fs.writeFileSync(
    page,
    `<!doctype html><html><head><style>
      html,body{margin:0;width:${width}px;height:${height}px;overflow:hidden;background:${bg ?? 'transparent'}}
      body{display:flex;align-items:center;justify-content:center}
      img{display:block;width:${w}px;height:${h}px;object-fit:contain;border-radius:${radius * 100}%;
          ${white ? 'filter:brightness(0) invert(1);' : ''}}
    </style></head><body><img src="${url(file)}"></body></html>`
  );
  renderPage(page, out, width, height);
};

const renderPage = (page, out, width, height) => {
  fs.rmSync(out, { force: true });
  execFileSync(browser, [
    '--headless=new',
    '--disable-gpu',
    '--hide-scrollbars',
    '--allow-file-access-from-files',
    '--force-device-scale-factor=1',
    '--default-background-color=00000000',
    `--window-size=${width},${height}`,
    `--screenshot=${out}`,
    url(page),
  ], { stdio: 'ignore' });
  if (!fs.existsSync(out)) throw new Error(`build-brand: failed to render ${out}`);
  const png = fs.readFileSync(out);
  const [pw, ph] = [png.readUInt32BE(16), png.readUInt32BE(20)];
  if (pw !== width || ph !== height) {
    throw new Error(`build-brand: ${out} came out ${pw}x${ph}, expected ${width}x${height}`);
  }
  count++;
};

/** An .ico holding one PNG per size. */
const writeIco = (out, pngs) => {
  const header = Buffer.alloc(6 + 16 * pngs.length);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(pngs.length, 4);
  let offset = header.length;
  pngs.forEach(({ size, data }, i) => {
    const e = 6 + 16 * i;
    header.writeUInt8(size >= 256 ? 0 : size, e);
    header.writeUInt8(size >= 256 ? 0 : size, e + 1);
    header.writeUInt16LE(1, e + 4); // planes
    header.writeUInt16LE(32, e + 6); // bits per pixel
    header.writeUInt32LE(data.length, e + 8);
    header.writeUInt32LE(offset, e + 12);
    offset += data.length;
  });
  fs.writeFileSync(out, Buffer.concat([header, ...pngs.map((p) => p.data)]));
};

// ---- Website ----
// Maskable icons keep their content inside the central 80% circle.
draw(FAVICON_SVG, path.join(publicDir, 'favicon-48.png'), 48);
draw(APP_ICON, path.join(publicDir, 'apple-touch-icon.png'), 180);
draw(APP_ICON, path.join(publicDir, 'icon-192.png'), 192);
draw(APP_ICON, path.join(publicDir, 'icon-512.png'), 512);
draw(APP_ICON, path.join(publicDir, 'icon-maskable-512.png'), 512, 512, { scale: 0.82, bg: COLORS.green });
fs.copyFileSync(FAVICON_SVG, path.join(publicDir, 'favicon.svg'));
fs.copyFileSync(path.join(src, 'favicon.ico'), path.join(publicDir, 'favicon.ico'));
fs.copyFileSync(LOGO_LIGHT, path.join(publicDir, 'logo.svg'));
fs.copyFileSync(LOGO_DARK, path.join(publicDir, 'logo-dark.svg'));

// Link preview card: the light-on-green logo and the tagline.
{
  const page = path.join(tmp, 'og.html');
  fs.writeFileSync(page, `<!doctype html><html><head><style>
    html,body{margin:0;width:1200px;height:630px;overflow:hidden}
    body{background:linear-gradient(135deg,#1F5A45,#143D2F);display:flex;flex-direction:column;
         align-items:center;justify-content:center;font-family:'Segoe UI',Arial,sans-serif;color:${COLORS.cream}}
    img{width:760px;display:block}
    h2{margin:44px 0 0;font-size:40px;font-weight:600}
    p{margin:14px 0 0;font-size:30px;opacity:.8}
    b{margin-top:34px;font-size:30px;color:${COLORS.gold}}
  </style></head><body>
    <img src="${url(LOGO_DARK)}">
    <h2>JMI &amp; AMU entrance preparation and student tools</h2>
    <p>PYQs · Mock tests · Semester papers · Results · Scholarships</p>
    <b>unistia.com</b>
  </body></html>`);
  renderPage(page, path.join(publicDir, 'og-image.png'), 1200, 630);
}

// ---- Flutter app ----
if (hasApp) {
  const app = (...p) => path.join(appDir, ...p);

  // In-app brand assets (BrandMark, drawer and sign-in wordmark)
  draw(path.join(src, 'icon-512.png'), app('assets/brand/unistia-icon.png'), 512);
  fs.copyFileSync(path.join(src, 'unistia-wordmark-light.png'), app('assets/brand/unistia-wordmark-light.png'));
  fs.copyFileSync(path.join(src, 'unistia-wordmark-dark.png'), app('assets/brand/unistia-wordmark-dark.png'));

  // Android. Adaptive icons are 108 dp with the visible part in the middle
  // 72 dp (a circle on many phones), so the icon is scaled into that.
  const densities = { mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 };
  for (const [d, k] of Object.entries(densities)) {
    const res = app(`android/app/src/main/res/mipmap-${d}`);
    draw(APP_ICON, path.join(res, 'ic_launcher.png'), 48 * k, 48 * k, { radius: 0.18 });
    draw(APP_ICON, path.join(res, 'ic_launcher_foreground.png'), 108 * k, 108 * k, { scale: 0.68 });
    draw(markOnly, path.join(res, 'ic_launcher_monochrome.png'), 108 * k, 108 * k, { scale: 0.62, white: true });
  }
  fs.writeFileSync(
    app('android/app/src/main/res/values/ic_launcher_background.xml'),
    `<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">${COLORS.green}</color>\n</resources>\n`
  );

  // iOS: square and opaque; iOS rounds the corners itself.
  const iosDir = app('ios/Runner/Assets.xcassets/AppIcon.appiconset');
  if (fs.existsSync(iosDir)) {
    for (const f of fs.readdirSync(iosDir)) {
      const m = f.match(/^Icon-App-([\d.]+)x[\d.]+@(\d)x\.png$/);
      if (!m) continue;
      const px = Math.round(Number(m[1]) * Number(m[2]));
      draw(APP_ICON, path.join(iosDir, f), px, px, { bg: COLORS.green });
    }
  }

  // macOS: the rounded square on the standard icon grid.
  const macDir = app('macos/Runner/Assets.xcassets/AppIcon.appiconset');
  if (fs.existsSync(macDir)) {
    for (const px of [16, 32, 64, 128, 256, 512, 1024]) {
      draw(APP_ICON, path.join(macDir, `app_icon_${px}.png`), px, px, { scale: 0.805, radius: 0.225 });
    }
  }

  // Windows: the bold mark reads best at taskbar sizes.
  const winIco = app('windows/runner/resources/app_icon.ico');
  if (fs.existsSync(path.dirname(winIco))) {
    const pngs = [16, 24, 32, 48, 64, 256].map((size) => {
      const out = path.join(tmp, `win-${size}.png`);
      draw(FAVICON_SVG, out, size);
      return { size, data: fs.readFileSync(out) };
    });
    writeIco(winIco, pngs);
  }

  // Flutter web
  const webDir = app('web');
  if (fs.existsSync(webDir)) {
    draw(FAVICON_SVG, path.join(webDir, 'favicon.png'), 32);
    draw(APP_ICON, path.join(webDir, 'icons/Icon-192.png'), 192);
    draw(APP_ICON, path.join(webDir, 'icons/Icon-512.png'), 512);
    draw(APP_ICON, path.join(webDir, 'icons/Icon-maskable-192.png'), 192, 192, { scale: 0.82, bg: COLORS.green });
    draw(APP_ICON, path.join(webDir, 'icons/Icon-maskable-512.png'), 512, 512, { scale: 0.82, bg: COLORS.green });
  }
}

fs.rmSync(tmp, { recursive: true, force: true });
console.log(`build-brand: rendered ${count} PNGs${hasApp ? ` (website and app at ${appDir})` : ' (website only)'}`);
