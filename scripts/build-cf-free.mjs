import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { build } from 'esbuild';

const root = process.cwd();
const nextAppDir = path.join(root, '.next', 'server', 'app');
const nextStaticDir = path.join(root, '.next', 'static');
const publicDir = path.join(root, 'public');
const outDir = path.join(root, 'dist-cf');
const assetsDir = path.join(outDir, 'assets');

if (!process.env.NEXT_PUBLIC_GA_ID && fs.existsSync(path.join(root, 'wrangler.toml'))) {
  const toml = fs.readFileSync(path.join(root, 'wrangler.toml'), 'utf8');
  const match = toml.match(/^\s*NEXT_PUBLIC_GA_ID\s*=\s*"([^"]*)"/m);
  if (match?.[1]) process.env.NEXT_PUBLIC_GA_ID = match[1];
}

if (!process.argv.includes('--skip-next-build')) {
  console.log('[build-cf-free] Running next build...');
  execSync('npx next build', { cwd: root, stdio: 'inherit', env: process.env });
}

fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(assetsDir, { recursive: true });

if (fs.existsSync(publicDir)) {
  fs.cpSync(publicDir, assetsDir, { recursive: true });
}

if (fs.existsSync(nextStaticDir)) {
  fs.cpSync(nextStaticDir, path.join(assetsDir, '_next', 'static'), { recursive: true });
}

function copyHtmlTree(srcDir, destDir, htmlLang) {
  if (!fs.existsSync(srcDir)) return;
  fs.mkdirSync(destDir, { recursive: true });
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    const srcPath = path.join(srcDir, entry.name);
    const destPath = path.join(destDir, entry.name);
    if (entry.isDirectory()) {
      copyHtmlTree(srcPath, destPath, htmlLang);
    } else if (entry.isFile() && entry.name.endsWith('.html')) {
      if (htmlLang && htmlLang !== 'en') {
        const html = fs.readFileSync(srcPath, 'utf8').replace('<html lang="en">', `<html lang="${htmlLang}">`);
        fs.writeFileSync(destPath, html);
      } else {
        fs.copyFileSync(srcPath, destPath);
      }
    }
  }
}

// Default locale (`en`) is served at root (`/`, `/step-viewer`, ...) without `/en` prefix.
const enHtml = path.join(nextAppDir, 'en.html');
if (fs.existsSync(enHtml)) {
  fs.copyFileSync(enHtml, path.join(assetsDir, 'index.html'));
}
copyHtmlTree(path.join(nextAppDir, 'en'), assetsDir, 'en');

for (const locale of ['de', 'ja', 'zh', 'es', 'fr']) {
  const locHtml = path.join(nextAppDir, `${locale}.html`);
  if (fs.existsSync(locHtml)) {
    const html = fs.readFileSync(locHtml, 'utf8').replace('<html lang="en">', `<html lang="${locale}">`);
    fs.writeFileSync(path.join(assetsDir, `${locale}.html`), html);
  }
  copyHtmlTree(path.join(nextAppDir, locale), path.join(assetsDir, locale), locale);
}

for (const staticRoute of ['robots.txt', 'sitemap.xml', 'llms.txt', 'llms-full.txt']) {
  const bodyFile = path.join(nextAppDir, `${staticRoute}.body`);
  if (fs.existsSync(bodyFile)) {
    fs.copyFileSync(bodyFile, path.join(assetsDir, staticRoute));
  } else {
    console.warn(`[build-cf-free] Warning: missing prerendered ${staticRoute}.body`);
  }
}

const notFoundHtml = path.join(nextAppDir, '_not-found.html');
if (fs.existsSync(notFoundHtml)) {
  fs.copyFileSync(notFoundHtml, path.join(assetsDir, '404.html'));
}

const shimPath = path.join(root, 'cloudflare', 'next-shim.ts');
await build({
  entryPoints: [path.join(root, 'cloudflare', 'worker.ts')],
  outfile: path.join(outDir, 'worker.mjs'),
  bundle: true,
  format: 'esm',
  platform: 'neutral',
  mainFields: ['module', 'main'],
  conditions: ['workerd', 'worker', 'browser', 'import'],
  minify: true,
  external: ['node:*'],
  alias: {
    'next/server': shimPath,
    'next/headers': shimPath,
    '@opennextjs/cloudflare': shimPath,
    '@': path.join(root, 'src'),
    crypto: 'node:crypto',
    fs: 'node:fs',
    path: 'node:path',
    async_hooks: 'node:async_hooks',
    process: 'node:process',
    buffer: 'node:buffer',
    stream: 'node:stream',
    util: 'node:util',
    url: 'node:url',
  },
});

const workerSizeKb = (fs.statSync(path.join(outDir, 'worker.mjs')).size / 1024).toFixed(1);
console.log(`[build-cf-free] Built dist-cf/worker.mjs (${workerSizeKb} KiB) + static assets.`);
