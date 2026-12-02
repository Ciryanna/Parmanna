// 网页字体：和 PDF 同一套开源字体，只裁出站点里实际用到的字，随网站一起分发（不引外部字体服务）。
import fs from 'node:fs';
import path from 'node:path';
import subsetFont from 'subset-font';
import { ROOT } from './content.mjs';

const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => String.fromCodePoint(a + i)).join('');
// 西文字体只管拉丁字母、希腊字母和常见符号；引号等中西共用标点交给中文字体
const LATIN = range(0x20, 0x7e) + range(0xa0, 0xff) + range(0x370, 0x3ff) + '–−×÷≈≠≤≥→←′″℃°·';
const LATIN_RANGE = 'U+20-7E, U+A0-B6, U+B8-FF, U+370-3FF, U+2013, U+2032-2033, U+2103, U+2190-2192, U+2212, U+2248, U+2260-2265';

const FACES = [
  { family: 'Pm Latin', file: 'STIXTwoText[wght].ttf', out: 'latin.woff2', weight: '400 700', text: 'latin', range: LATIN_RANGE },
  { family: 'Pm Latin', file: 'STIXTwoText-Italic[wght].ttf', out: 'latin-italic.woff2', weight: '400 700', style: 'italic', text: 'latin', range: LATIN_RANGE },
  { family: 'Pm Song', file: 'NotoSerifSC-Regular.otf', out: 'song-400.woff2', weight: '400' },
  { family: 'Pm Song', file: 'NotoSerifSC-SemiBold.otf', out: 'song-600.woff2', weight: '600 700' },
  { family: 'Pm Hei', file: 'NotoSansSC-Bold.otf', out: 'hei-700.woff2', weight: '500 700' },
  // 朱雀仿宋的引号是半角宽，借宋体的全角引号
  { family: 'Pm Quotes', file: 'NotoSerifSC-Regular.otf', out: 'quotes.woff2', weight: '400', text: '“”‘’', range: 'U+2018-201D' },
  { family: 'Pm Fang', file: 'ZhuqueFangsong-Regular.ttf', out: 'fang.woff2', weight: '400' },
];

// 每个 @font-face 都写同样的 ascent / descent / line-gap：行内第一个字体（西文字体）的度量会决定整行的基线位置，
// 各字体度量不一样，黑体和宋体并排时基线就差几个像素（目录里“第一章”比章名低）。统一成思源字体的数值。
// 返回生成的 @font-face CSS；缺字体文件时返回 null（网页退回系统字体）
export async function buildWebfonts(outDir, textSources) {
  const dir = path.join(ROOT, '.fonts');
  if (!FACES.every((f) => fs.existsSync(path.join(dir, f.file)))) return null;
  const chars = new Set(range(0x20, 0x7e));
  for (const s of textSources) for (const c of s) chars.add(c);
  const all = [...chars].join('');
  fs.mkdirSync(outDir, { recursive: true });
  const css = [];
  for (const f of FACES) {
    const text = f.text === 'latin' ? LATIN : f.text || all;
    const buf = await subsetFont(fs.readFileSync(path.join(dir, f.file)), text, { targetFormat: 'woff2' });
    fs.writeFileSync(path.join(outDir, f.out), buf);
    css.push(`@font-face{font-family:"${f.family}";src:url("${f.out}") format("woff2");font-weight:${f.weight};font-style:${f.style || 'normal'};font-display:swap;ascent-override:116%;descent-override:29%;line-gap-override:0%${f.range ? `;unicode-range:${f.range}` : ''}}`);
  }
  return css.join('\n') + '\n';
}
