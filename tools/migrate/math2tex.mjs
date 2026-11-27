// 旧书稿的 Typst 公式 → LaTeX（新仓库统一用 LaTeX 写公式：GitHub、网页 KaTeX、Typst mitex 都能读）。
// 只覆盖旧稿里出现过的写法；遇到不认识的会记进 warnings。

const SYM = {
  'α': '\\alpha', 'β': '\\beta', 'γ': '\\gamma', 'δ': '\\delta', 'ε': '\\varepsilon', 'ϵ': '\\epsilon',
  'ζ': '\\zeta', 'η': '\\eta', 'θ': '\\theta', 'ϑ': '\\vartheta', 'ι': '\\iota', 'κ': '\\kappa',
  'λ': '\\lambda', 'μ': '\\mu', 'ν': '\\nu', 'ξ': '\\xi', 'π': '\\pi', 'ρ': '\\rho', 'σ': '\\sigma',
  'τ': '\\tau', 'υ': '\\upsilon', 'φ': '\\varphi', 'ϕ': '\\phi', 'χ': '\\chi', 'ψ': '\\psi', 'ω': '\\omega',
  'Γ': '\\Gamma', 'Δ': '\\Delta', '∆': '\\Delta', 'Θ': '\\Theta', 'Λ': '\\Lambda', 'Ξ': '\\Xi', 'Π': '\\Pi',
  'Σ': '\\Sigma', 'Φ': '\\Phi', 'Ψ': '\\Psi', 'Ω': '\\Omega',
  '×': '\\times', '·': '\\cdot', '⋅': '\\cdot', '÷': '\\div', '±': '\\pm', '∓': '\\mp',
  '≈': '\\approx', '≠': '\\neq', '≤': '\\leq', '≥': '\\geq', '⩽': '\\leqslant', '⩾': '\\geqslant',
  '≪': '\\ll', '≫': '\\gg', '∝': '\\propto', '∞': '\\infty', '≡': '\\equiv', '∼': '\\sim', '~': '\\sim',
  '→': '\\rightarrow', '←': '\\leftarrow', '⇒': '\\Rightarrow', '⟹': '\\Longrightarrow', '↔': '\\leftrightarrow',
  '⇌': '\\rightleftharpoons', '↑': '\\uparrow', '↓': '\\downarrow',
  '−': '-', '–': '-', '′': "'", '″': "''", '°': '^{\\circ}', '∠': '\\angle', '⊥': '\\perp', '∥': '\\parallel',
  '∑': '\\sum', '∫': '\\int', '∮': '\\oint', '∂': '\\partial', '∇': '\\nabla', '√': '\\surd',
  '…': '\\ldots', '⋯': '\\cdots', '∈': '\\in', '∴': '\\therefore', '∵': '\\because', 'ℏ': '\\hbar',
  '℃': '{^{\\circ}\\mathrm{C}}', '△': '\\triangle', '□': '\\square', '%': '\\%', '‰': '\\text{‰}',
  '⟨': '\\langle', '⟩': '\\rangle', '∗': '\\ast', '∘': '\\circ', '⊗': '\\otimes', '⊙': '\\odot',
  '{': '\\{', '}': '\\}', '#': '\\#', '&': '\\&',
};
const IDENT = {
  thin: '\\,', med: '\\:', thick: '\\;', quad: '\\quad', wide: '\\qquad', space: '\\ ',
  sin: '\\sin', cos: '\\cos', tan: '\\tan', cot: '\\cot', ln: '\\ln', lg: '\\lg', log: '\\log',
  max: '\\max', min: '\\min', exp: '\\exp', lim: '\\lim', arcsin: '\\arcsin', arccos: '\\arccos', arctan: '\\arctan',
  slash: '/', dots: '\\ldots', 'dots.c': '\\cdots', times: '\\times', 'dot.op': '\\cdot', approx: '\\approx',
  infinity: '\\infty', degree: '^{\\circ}', prime: "'", 'arrow.r': '\\rightarrow', 'arrow.l': '\\leftarrow',
  'arrow.r.double': '\\Rightarrow', pi: '\\pi', hbar: '\\hbar', plus: '+', minus: '-', eq: '=',
};
const FUNC_WORDS = new Set(['sin', 'cos', 'tan', 'cot', 'ln', 'lg', 'log', 'max', 'min', 'exp', 'lim', 'arcsin', 'arccos', 'arctan']);

export function makeMathConverter(warn) {
  function tex(src) {
    const t = new MP(src, warn);
    const out = t.seq(null);
    return out.replace(/\s+/g, ' ').trim();
  }
  return tex;
}

const hasCJK = (s) => /[\u3000-\u9fff\uff00-\uffef]/.test(s);

function strTex(s) {
  if (FUNC_WORDS.has(s)) return `\\${s} `;
  if (hasCJK(s) || /[^\x00-\x7f]/.test(s)) return `\\text{${s.replace(/[{}]/g, '\\$&')}}`;
  const esc = s.replace(/\\/g, '\\backslash ').replace(/([%#&{}_$])/g, '\\$1').replace(/ /g, '\\ ');
  return `\\mathrm{${esc}}`;
}

class MP {
  constructor(s, warn) { this.s = s; this.i = 0; this.warn = warn; }
  ws() { let w = ''; while (this.i < this.s.length && /\s/.test(this.s[this.i])) { w += this.s[this.i]; this.i++; } return w; }

  // 读到 stop 集合里的字符为止（顶层逗号、右括号）
  seq(stops) {
    let out = '';
    while (this.i < this.s.length) {
      const c = this.s[this.i];
      if (stops && stops.includes(c)) break;
      const w = this.ws();
      if (w) { out += ' '; continue; }
      let atom = this.atom(stops);
      if (atom == null) break;
      // 上下标
      for (;;) {
        const c2 = this.s[this.i];
        if (c2 === '_' || c2 === '^') {
          this.i++;
          const sub = this.attachArg();
          atom = `{${atom}}${c2}{${sub}}`;
        } else break;
      }
      // 斜线分式 a / b
      const save = this.i;
      const w2 = this.ws();
      if (this.s[this.i] === '/' ) {
        this.i++; this.ws();
        let den = this.atom(stops);
        atom = `\\frac{${atom}}{${den}}`;
      } else { this.i = save; }
      out += atom;
    }
    return out;
  }

  attachArg() {
    if (this.s[this.i] === '(') {
      this.i++;
      const v = this.seq([')']);
      this.i++;
      return v;
    }
    return this.atom(null) ?? '';
  }

  atom(stops) {
    const s = this.s, c = s[this.i];
    if (c === undefined) return null;
    if (c === '"') {
      let j = this.i + 1, v = '';
      while (s[j] !== '"') { if (s[j] === '\\') { j++; } v += s[j]; j++; }
      this.i = j + 1;
      return strTex(v);
    }
    if (c === '\\') {
      const n = s[this.i + 1];
      this.i += 2;
      if (n === 'u' && s[this.i] === '{') {
        const j = s.indexOf('}', this.i);
        const ch = String.fromCodePoint(parseInt(s.slice(this.i + 1, j), 16));
        this.i = j + 1;
        return SYM[ch] ? SYM[ch] + ' ' : ch;
      }
      if (n === '(' || n === ')' || n === '[' || n === ']' || n === '/' || n === '|' || n === '*' || n === '-' || n === '+' || n === '=' || n === '<' || n === '>' || n === '!' || n === '.' || n === ',' || n === ':' || n === ';') return n;
      if (n === '{' || n === '}' || n === '#' || n === '%' || n === '&' || n === '$' || n === '_') return '\\' + n;
      if (n === ' ') return '\\ ';
      this.warn?.(`未知转义 \\${n} in ${s}`);
      return n;
    }
    const id = /^[A-Za-z][A-Za-z0-9]*(\.[A-Za-z]+)*/.exec(s.slice(this.i));
    if (id) {
      const name = id[0];
      this.i += name.length;
      if (s[this.i] === '(' && name.length > 1) return this.func(name);
      if (name.length === 1) return name;
      if (IDENT[name] !== undefined) return IDENT[name] + ' ';
      this.warn?.(`未知标识符 ${name} in ${s}`);
      return `\\mathrm{${name}}`;
    }
    const num = /^\d+(\.\d+)?/.exec(s.slice(this.i));
    if (num) { this.i += num[0].length; return num[0]; }
    this.i++;
    if (c === '(') { // 普通括号：原样
      return '(';
    }
    if (c === ')') return ')';
    if (SYM[c] !== undefined) return SYM[c] + ' ';
    if (/[A-Za-z0-9+\-=<>,.;:!|'*\/\[\]?]/.test(c)) return c === '*' ? '\\ast ' : c;
    this.warn?.(`未知字符 ${c} (U+${c.codePointAt(0).toString(16)}) in ${s}`);
    return hasCJK(c) ? `\\text{${c}}` : c;
  }

  // 函数参数：位置参数与命名参数
  fargs() {
    this.i++; // (
    const pos = [], named = {};
    for (;;) {
      this.ws();
      if (this.s[this.i] === ')') { this.i++; break; }
      const m = /^([a-z]+)\s*:/.exec(this.s.slice(this.i, this.i + 12));
      let name = null;
      if (m) { name = m[1]; this.i += m[0].length; }
      const v = this.seqBalanced();
      if (name) named[name] = v; else pos.push(v);
      if (this.s[this.i] === ',') { this.i++; continue; }
      if (this.s[this.i] === ')') { this.i++; break; }
      throw new Error('math arg parse error: ' + this.s);
    }
    return { pos, named };
  }

  // 读一个参数：遇到顶层逗号或右括号停（括号嵌套按普通括号计数）
  seqBalanced() {
    // 先把参数的原文切出来，再递归转换
    let depth = 0, j = this.i;
    const s = this.s;
    while (j < s.length) {
      const c = s[j];
      if (c === '\\') { j += 2; continue; }
      if (c === '"') { j++; while (s[j] !== '"') { if (s[j] === '\\') j++; j++; } j++; continue; }
      if (c === '(') depth++;
      if (c === ')') { if (depth === 0) break; depth--; }
      if (c === ',' && depth === 0) break;
      j++;
    }
    const raw = s.slice(this.i, j);
    this.i = j;
    const sub = new MP(raw, this.warn);
    return sub.seq(null).trim();
  }

  func(name) {
    const { pos, named } = this.fargs();
    const a0 = pos[0] ?? '';
    switch (name) {
      case 'attach': {
        let out = '';
        if (named.tl !== undefined || named.bl !== undefined) {
          out += '{}';
          if (named.tl !== undefined) out += `^{${named.tl}}`;
          if (named.bl !== undefined) out += `_{${named.bl}}`;
        }
        // 底数是单个字母、数字、命令时不加花括号：x_{0}、10^{8}、\mathrm{m}^{2}
        out += /^([A-Za-z]|\d+(\.\d+)?|\\[A-Za-z]+ ?|\\(mathrm|text|mathit)\{[^{}]*\})$/.test(a0.trim()) ? a0.trim() : `{${a0}}`;
        if (named.b !== undefined) out += `_{${named.b}}`;
        if (named.t !== undefined) out += `^{${named.t}}`;
        if (named.tr !== undefined) out += `^{${named.tr}}`;
        if (named.br !== undefined) out += `_{${named.br}}`;
        return out;
      }
      case 'frac': return `\\frac{${a0}}{${pos[1] ?? ''}}`;
      case 'sqrt': return `\\sqrt{${a0}}`;
      case 'root': return `\\sqrt[${a0}]{${pos[1] ?? ''}}`;
      case 'abs': return `\\left|${a0}\\right|`;
      case 'norm': return `\\left\\|${a0}\\right\\|`;
      case 'italic': return `\\mathit{${a0}}`;
      case 'upright': return `\\mathrm{${a0}}`;
      case 'bold': return `\\boldsymbol{${a0}}`;
      case 'vec': return `\\vec{${a0}}`;
      case 'overline': return `\\overline{${a0}}`;
      case 'dot': return `\\dot{${a0}}`;
      case 'hat': return `\\hat{${a0}}`;
      case 'lr': {
        const t = a0.trim();
        const pairs = [['(', ')'], ['[', ']'], ['|', '|'], ['\\{', '\\}']];
        for (const [l, r] of pairs) {
          if (t.startsWith(l) && t.endsWith(r)) {
            return `\\left${l}${t.slice(l.length, t.length - r.length)}\\right${r}`;
          }
        }
        this.warn?.(`lr 无法配对: ${t}`);
        return t;
      }
      case 'cases': return `\\begin{cases}${pos.join('\\\\')}\\end{cases}`;
      default:
        this.warn?.(`未知函数 ${name}`);
        return `\\operatorname{${name}}(${pos.join(',')})`;
    }
  }
}
