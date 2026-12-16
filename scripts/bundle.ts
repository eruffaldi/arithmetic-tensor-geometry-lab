// Bundles src/index.ts with esbuild and inlines it plus a Base64 KaTeX payload (fonts as woff2 data URIs) into dist/index.html.
import { build } from 'esbuild';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { encodeBase64Text } from '../src/payload';

const root = join(dirname(new URL(import.meta.url).pathname), '..');
const kdir = join(root, 'node_modules/katex/dist');
let css = readFileSync(join(kdir, 'katex.min.css'), 'utf8');
css = css.replace(/url\((fonts\/[^)]+?\.woff2)\)\s*format\("woff2"\)(,[^;}]*)?/g, (_m, f) =>
  `url(data:font/woff2;base64,${readFileSync(join(kdir, f)).toString('base64')}) format("woff2")`);
const js = readFileSync(join(kdir, 'katex.min.js'), 'utf8');
const ar = readFileSync(join(kdir, 'contrib/auto-render.min.js'), 'utf8');
const payload = encodeBase64Text(JSON.stringify({ css, js, ar }));

const out = await build({ entryPoints: [join(root, 'src/index.ts')], bundle: true, minify: true, format: 'iife', target: 'es2020', write: false });
const app = out.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const html = readFileSync(join(root, 'src/index.html'), 'utf8').split('__PAYLOAD__').join(payload).split('__APP__').join(app);
mkdirSync(join(root, 'dist'), { recursive: true });
writeFileSync(join(root, 'dist/index.html'), html);
console.log(`dist/index.html  ${(html.length / 1024).toFixed(0)} KiB (app ${(app.length / 1024).toFixed(0)} KiB, KaTeX payload ${(payload.length / 1024).toFixed(0)} KiB)`);
