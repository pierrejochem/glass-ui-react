// Renders the media kit in media/ from the real components and stylesheet.
//
// Each image is the built library rendered to static markup, styled by
// src/styles/liquid.css and screenshotted by headless Chrome. Run it with
// `npm run media`. Set CHROME to the browser binary if it is not on PATH as
// google-chrome.

import { execFileSync } from 'node:child_process';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import {
  Badge,
  Button,
  Card,
  ModeRack,
  ModeToggle,
  Segmented,
  Slider,
  Switch,
} from '../dist/index.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'media');
const chrome = process.env.CHROME ?? 'google-chrome';

const css = pathToFileURL(join(root, 'src/styles/liquid.css')).href;
const icon = await readFile(join(root, 'docs/icon.svg'), 'utf8');

const rack = h(
  ModeRack,
  null,
  h(ModeToggle, { name: 'Sleep', accent: 'sleep', defaultPressed: true, onLabel: 'Dims at 10:30' }),
  h(ModeToggle, { name: 'Do not disturb', accent: 'dnd', offLabel: 'Calls allowed' }),
  h(ModeToggle, { name: 'Personal', accent: 'personal', defaultPressed: true, onLabel: 'Work apps hidden' }),
);

const panel = h(
  Card,
  { title: 'Evening' },
  h(Segmented, {
    'aria-label': 'Range',
    defaultValue: 'week',
    options: [
      { value: 'day', label: 'Day' },
      { value: 'week', label: 'Week' },
      { value: 'month', label: 'Month' },
    ],
  }),
  h(Switch, { label: 'Dim the screen', accent: 'sleep', defaultChecked: true }),
  h(Switch, { label: 'Silence calls', accent: 'dnd' }),
  h(Slider, { 'aria-label': 'Volume', defaultValue: 62 }),
  h(
    'div',
    { className: 'row' },
    h(Button, { variant: 'primary' }, 'Save'),
    h(Button, null, 'Cancel'),
    h(Badge, { color: 'var(--ok)' }, 'Synced'),
  ),
);

const copy = h(
  'div',
  { className: 'copy' },
  h('div', { className: 'brand' }, h('span', { className: 'dot' }), 'glass-ui-react'),
  h('h1', null, 'Glass that lights up when it’s on.'),
  h('p', null, '36 React components built on one material. TypeScript, MIT.'),
);

const scene = (...children) => renderToStaticMarkup(h('main', null, ...children));

// [file, width, height, theme, markup, layout CSS]
const wide = (name, theme) => [
  name,
  1600,
  900,
  theme,
  scene(copy, h('div', { className: 'rackbox' }, rack), h('div', { className: 'panel' }, panel)),
  `main{grid-template-columns:540px 470px 360px;gap:52px}
   h1{font-size:68px}`,
];

const images = [
  wide('hero-dark', 'dark'),
  wide('hero-light', 'light'),
  [
    'social-preview',
    1280,
    640,
    'dark',
    scene(copy, h('div', { className: 'rackbox' }, rack)),
    `main{grid-template-columns:620px 500px;gap:40px}
     h1{font-size:68px}`,
  ],
  [
    'banner',
    1500,
    500,
    'dark',
    scene(copy, h('div', { className: 'rackbox' }, rack)),
    `main{grid-template-columns:720px 520px;gap:60px}
     h1{font-size:58px}
     .rackbox{zoom:.86}`,
  ],
  [
    'square',
    1080,
    1080,
    'dark',
    scene(copy, h('div', { className: 'rackbox' }, rack)),
    `main{grid-template-columns:900px;gap:30px;justify-items:center}
     .copy{text-align:center}
     .brand{justify-content:center}
     h1{font-size:76px}
     .rackbox{zoom:1.2}`,
  ],
];

const page = (theme, body, layout) => `<!doctype html>
<html lang="en" data-theme="${theme}">
<meta charset="utf-8">
<link rel="stylesheet" href="${css}">
<style>
  *{transition:none!important;animation:none!important}
  html,body{height:100%;overflow:hidden}
  body{min-height:0;
    background:
      radial-gradient(60% 75% at 12% -10%, color-mix(in srgb,var(--sleep) 26%,transparent), transparent 70%),
      radial-gradient(50% 65% at 96% 108%, color-mix(in srgb,var(--personal) 22%,transparent), transparent 70%),
      linear-gradient(158deg,var(--bg-1),var(--bg-2) 78%)}
  main{height:100%;display:grid;align-content:center;justify-content:center;align-items:center}
  .brand{display:flex;align-items:center;gap:14px;font-size:24px;font-weight:700;color:var(--ink-soft)}
  .dot{width:18px;height:18px;border-radius:50%;background:var(--sleep);box-shadow:0 0 26px 5px var(--sleep)}
  h1{margin:28px 0 22px;line-height:1.04;letter-spacing:-.04em;font-weight:800;text-wrap:balance}
  p{margin:0;font-size:26px;line-height:1.45;color:var(--ink-soft);text-wrap:balance}
  .stage{min-height:0;padding:0}
  .panel .card{display:grid;gap:20px;padding:28px}
  .panel h2{margin:0}
  .row{display:flex;gap:10px;align-items:center}
  ${layout}
</style>
${body}
</html>`;

const shoot = (url, file, width, height, extra = []) =>
  execFileSync(
    chrome,
    [
      '--headless',
      '--disable-gpu',
      '--hide-scrollbars',
      '--force-device-scale-factor=1',
      '--virtual-time-budget=2000',
      `--window-size=${width},${height}`,
      `--screenshot=${file}`,
      ...extra,
      url,
    ],
    { stdio: 'ignore' },
  );

await mkdir(out, { recursive: true });
const work = await mkdtemp(join(tmpdir(), 'glass-media-'));

try {
  for (const [name, width, height, theme, body, layout] of images) {
    const source = join(work, `${name}.html`);
    await writeFile(source, page(theme, body, layout));
    shoot(pathToFileURL(source).href, join(out, `${name}.png`), width, height);
    console.log(`media/${name}.png  ${width}x${height}`);
  }

  // the logo is the favicon at full size, on a transparent ground
  for (const size of [512, 1024]) {
    const source = join(work, `logo-${size}.html`);
    const sized = icon.replace('<svg ', `<svg width="${size}" height="${size}" `);
    await writeFile(source, `<!doctype html><style>html,body{margin:0}svg{display:block}</style>${sized}`);
    shoot(pathToFileURL(source).href, join(out, `logo-${size}.png`), size, size, [
      '--default-background-color=00000000',
    ]);
    console.log(`media/logo-${size}.png  ${size}x${size}`);
  }
} finally {
  await rm(work, { recursive: true, force: true });
}
