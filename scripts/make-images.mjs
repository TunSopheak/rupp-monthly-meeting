// Makes assets/og-image.png, favicon-32.png and apple-touch-icon.png
// with the Chrome already on your computer (no packages needed).
//   node scripts/make-images.mjs
// Set CHROME_PATH if Chrome is somewhere else.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { tmpdir } from 'node:os';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const chrome = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium'
].find(p => p && existsSync(p));
if (!chrome) throw new Error('Chrome not found. Set CHROME_PATH.');

function shot(page, out, width, height, transparent = false) {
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

mkdirSync(join(root, 'assets'), { recursive: true });
shot(join(root, 'scripts/og-image.html'), join(root, 'assets/og-image.png'), 1200, 630);

// icons: the favicon svg on a page of the right size
const svg = readFileSync(join(root, 'favicon.svg'), 'utf8');
const tmp = join(tmpdir(), 'rupp-icon.html');
const iconPage = (size, bg) => `<!DOCTYPE html><style>*{margin:0}body{width:${size}px;height:${size}px;background:${bg};
  display:flex;align-items:center;justify-content:center}svg{width:${Math.round(size * (bg ? 0.78 : 1))}px;height:auto}</style>${svg}`;

writeFileSync(tmp, iconPage(32, ''));
shot(tmp, join(root, 'favicon-32.png'), 32, 32, true);
writeFileSync(tmp, iconPage(180, '#FFF3E4'));
shot(tmp, join(root, 'apple-touch-icon.png'), 180, 180);
rmSync(tmp);
