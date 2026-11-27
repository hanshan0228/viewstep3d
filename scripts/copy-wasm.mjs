import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const srcDir = path.join(root, 'node_modules', 'occt-import-js', 'dist');
const destDir = path.join(root, 'public', 'wasm');

if (fs.existsSync(srcDir)) {
  fs.mkdirSync(destDir, { recursive: true });
  for (const file of ['occt-import-js.js', 'occt-import-js.wasm']) {
    const src = path.join(srcDir, file);
    const dest = path.join(destDir, file);
    if (fs.existsSync(src)) {
      fs.copyFileSync(src, dest);
      console.log(`[postinstall] Copied ${file} -> public/wasm/${file}`);
    }
  }
} else {
  console.warn('[postinstall] occt-import-js/dist not found, skipping WASM copy.');
}
