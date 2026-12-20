// 本地预览 dist/：node scripts/serve.mjs [端口]。模拟 GitHub Pages 的子路径（/Parmanna/）。
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, readYaml } from './lib/content.mjs';

const port = +(process.argv[2] || process.env.PORT || 4321);
const base = new URL(process.env.SITE_URL || readYaml(path.join(ROOT, 'book.yml')).网址).pathname; // 例如 /Parmanna/
const DIST = path.join(ROOT, 'dist');
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif', '.webp': 'image/webp', '.pdf': 'application/pdf', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf', '.md': 'text/markdown; charset=utf-8' };

http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (p === '/' && base !== '/') { res.writeHead(302, { Location: base }); return res.end(); }
  if (!p.startsWith(base)) { res.writeHead(404); return res.end('not found'); }
  let f = path.join(DIST, p.slice(base.length));
  if (!f.startsWith(DIST)) { res.writeHead(403); return res.end(); }
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) {
    if (!p.endsWith('/')) { res.writeHead(301, { Location: p + '/' }); return res.end(); }
    f = path.join(f, 'index.html');
  }
  if (!fs.existsSync(f)) { res.writeHead(404, { 'Content-Type': TYPES['.html'] }); return fs.createReadStream(path.join(DIST, '404.html')).pipe(res); }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(f).toLowerCase()] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
}).listen(port, () => console.log(`预览：http://localhost:${port}${base}`));
