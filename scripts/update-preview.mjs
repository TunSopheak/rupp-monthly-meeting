// Updates the link preview from meeting.js:
//   1. the <title> and preview text in index.html
//   2. the preview picture assets/og-image.png (and the app icons)
//
//   npm run update-preview
//
// It uses the Chrome already on your computer. Set CHROME_PATH if it can't find it.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { tmpdir } from 'node:os';
import { MEETING } from '../meeting.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const { preview } = MEETING;

// ---- 1. text in index.html ----
const esc = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
let html = readFileSync(join(root, 'index.html'), 'utf8');
const setTag = (attr, name, value) => {
  html = html.replace(new RegExp(`(<meta ${attr}="${name}" content=")[^"]*(")`), `$1${esc(value)}$2`);
};
html = html.replace(/<title>[^<]*<\/title>/, `<title>${esc(preview.title)}</title>`);
setTag('name', 'description', preview.description);
setTag('property', 'og:title', preview.title);
setTag('property', 'og:description', preview.description);
setTag('property', 'og:image:alt', preview.title);
setTag('name', 'twitter:title', preview.title);
setTag('name', 'twitter:description', preview.description);
writeFileSync(join(root, 'index.html'), html);
console.log('updated index.html');

// ---- 2. pictures ----
const chrome = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium'
].find(p => p && existsSync(p));
if (!chrome) throw new Error('Chrome not found. Set CHROME_PATH.');

function screenshot(page, out, width, height, transparent = false) {
  execFileSync(chrome, [
    '--headless',
    '--disable-gpu',
    '--hide-scrollbars',
    '--force-device-scale-factor=1',
    `--window-size=${width},${height}`,
    '--virtual-time-budget=10000', // wait for Google Fonts
    ...(transparent ? ['--default-background-color=00000000'] : []),
    `--screenshot=${out}`,
    pathToFileURL(page).href
  ], { stdio: 'ignore' });
  console.log('made', out);
}

// preview picture: fill the template, then take a 1200x630 screenshot
const tmp = join(tmpdir(), 'rupp-preview.html');
const template = readFileSync(join(root, 'scripts/og-image.html'), 'utf8');
writeFileSync(tmp, template.replace(/{{(\w+)}}/g, (_, key) => esc(preview.image[key] ?? '')));
screenshot(tmp, join(root, 'assets/og-image.png'), 1200, 630);

// app icons: the favicon svg on a page of the right size
const svg = readFileSync(join(root, 'favicon.svg'), 'utf8');
const iconPage = (size, bg) => `<!DOCTYPE html><style>*{margin:0}body{width:${size}px;height:${size}px;background:${bg};
  display:flex;align-items:center;justify-content:center}svg{width:${Math.round(size * (bg ? 0.78 : 1))}px;height:auto}</style>${svg}`;
writeFileSync(tmp, iconPage(32, ''));
screenshot(tmp, join(root, 'favicon-32.png'), 32, 32, true);
writeFileSync(tmp, iconPage(180, '#FFF3E4'));
screenshot(tmp, join(root, 'apple-touch-icon.png'), 180, 180);
rmSync(tmp);

console.log('\nDone. Check assets/og-image.png, then commit and push.');
