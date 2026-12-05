// 将 dist/（不含 pdf/）打包为 Cloudflare CLI Build Output Specification v1 目录，供 PR 预览上传使用。
import fs from 'node:fs';
import path from 'node:path';
import { ROOT } from './lib/content.mjs';

const distDir = path.join(ROOT, 'dist');
const v1Dir = path.join(ROOT, '.cloudflare', 'output', 'v1');
const workerDir = path.join(v1Dir, 'workers', 'default');
const assetsDir = path.join(workerDir, 'assets');

if (!fs.existsSync(path.join(distDir, 'index.html'))) {
  console.error('错误：未找到 dist/index.html，请先运行 npm run build:site。');
  process.exit(1);
}

fs.rmSync(v1Dir, { recursive: true, force: true });
fs.mkdirSync(assetsDir, { recursive: true });

fs.writeFileSync(
  path.join(v1Dir, 'config.json'),
  JSON.stringify(
    {
      producer: { name: 'parmanna-preview', version: '1.0.0' },
      buildContext: { isPreview: false },
    },
    null,
    2,
  ) + '\n',
);

fs.writeFileSync(
  path.join(workerDir, 'worker.config.json'),
  JSON.stringify(
    {
      name: 'parmanna-preview',
      compatibilityDate: '2026-09-30',
      workersDev: true,
      previewUrls: true,
      assets: {
        htmlHandling: 'auto-trailing-slash',
        notFoundHandling: 'none',
      },
    },
    null,
    2,
  ) + '\n',
);

let fileCount = 0;
let totalBytes = 0;

fs.cpSync(distDir, assetsDir, {
  recursive: true,
  filter(src) {
    const rel = path.relative(distDir, src).replace(/\\/g, '/');
    if (rel === 'pdf' || rel.startsWith('pdf/')) return false;
    if (rel && fs.statSync(src).isFile()) {
      fileCount += 1;
      totalBytes += fs.statSync(src).size;
    }
    return true;
  },
});

console.log(`已准备 Cloudflare 静态预览产物：${fileCount} 个文件，共 ${(totalBytes / 1024 / 1024).toFixed(2)} MB（已排除 pdf/）`);
