// 下载数字版用的字体到 .fonts/（已在 .gitignore）。本地和 GitHub Actions 用同一套，排出来才一样。
// 全部是开源可商用字体：思源宋体、思源黑体（SIL OFL）、霞鹜文楷（SIL OFL）、STIX Two（SIL OFL）。
import fs from 'node:fs';
import path from 'node:path';
import { ROOT } from './lib/content.mjs';

const NOTO = 'https://raw.githubusercontent.com/notofonts/noto-cjk/main';
const GF = 'https://raw.githubusercontent.com/google/fonts/main/ofl';
const FONTS = [
  [`${NOTO}/Serif/SubsetOTF/SC/NotoSerifSC-Regular.otf`, 'NotoSerifSC-Regular.otf'],
  [`${NOTO}/Serif/SubsetOTF/SC/NotoSerifSC-SemiBold.otf`, 'NotoSerifSC-SemiBold.otf'],
  [`${NOTO}/Serif/SubsetOTF/SC/NotoSerifSC-Bold.otf`, 'NotoSerifSC-Bold.otf'],
  [`${NOTO}/Sans/SubsetOTF/SC/NotoSansSC-Regular.otf`, 'NotoSansSC-Regular.otf'],
  [`${NOTO}/Sans/SubsetOTF/SC/NotoSansSC-Medium.otf`, 'NotoSansSC-Medium.otf'],
  [`${NOTO}/Sans/SubsetOTF/SC/NotoSansSC-Bold.otf`, 'NotoSansSC-Bold.otf'],
  ['https://github.com/lxgw/LxgwWenKai/releases/download/v1.530/LXGWWenKai-Regular.ttf', 'LXGWWenKai-Regular.ttf'],
  ['https://github.com/lxgw/LxgwWenKai/releases/download/v1.530/LXGWWenKai-Medium.ttf', 'LXGWWenKai-Medium.ttf'],
  [`${GF}/stixtwotext/STIXTwoText%5Bwght%5D.ttf`, 'STIXTwoText[wght].ttf'],
  [`${GF}/stixtwotext/STIXTwoText-Italic%5Bwght%5D.ttf`, 'STIXTwoText-Italic[wght].ttf'],
  [`${GF}/stixtwomath/STIXTwoMath-Regular.ttf`, 'STIXTwoMath-Regular.ttf'],
];

const dir = path.join(ROOT, '.fonts');
fs.mkdirSync(dir, { recursive: true });
for (const [url, name] of FONTS) {
  const out = path.join(dir, name);
  if (fs.existsSync(out) && fs.statSync(out).size > 10000) { console.log('已有', name); continue; }
  let buf;
  for (let i = 1; ; i++) { // 网络偶尔断，重试几次
    try {
      const res = await fetch(url, { redirect: 'follow' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      buf = Buffer.from(await res.arrayBuffer());
      break;
    } catch (e) {
      if (i >= 5) throw new Error(`${name} 下载失败：${e.message} ${url}`);
      await new Promise((r) => setTimeout(r, 1500 * i));
    }
  }
  fs.writeFileSync(out, buf);
  console.log('下载', name, (fs.statSync(out).size / 1e6).toFixed(1), 'MB');
}
