// 只为迁移旧书稿写的 Typst 子集解析器：旧稿是脚本生成的，结构很规整，
// 只用到 #函数(参数)[内容]、"字符串"、$公式$、#[...] 这几种写法。

export function parseMarkup(src) {
  const p = new Parser(src);
  const nodes = p.markup(null);
  return nodes;
}

class Parser {
  constructor(s) { this.s = s; this.i = 0; }
  peek(o = 0) { return this.s[this.i + o]; }
  err(msg) {
    const ctx = this.s.slice(Math.max(0, this.i - 60), this.i + 60);
    throw new Error(`${msg} at ${this.i}: …${ctx}…`);
  }
  ws() { while (this.i < this.s.length && /\s/.test(this.s[this.i])) this.i++; }

  // 标记模式：读到 end（']' 或文件末尾）为止
  markup(end) {
    const out = [];
    let buf = '';
    const flush = () => { if (buf) { out.push({ t: 'raw', v: buf }); buf = ''; } };
    while (this.i < this.s.length) {
      const c = this.s[this.i];
      if (end && c === end) break;
      if (c === '/' && this.peek(1) === '/') { // 行注释
        while (this.i < this.s.length && this.s[this.i] !== '\n') this.i++;
        continue;
      }
      if (c === '#') { flush(); this.i++; out.push(this.hashExpr()); continue; }
      if (c === '$') { flush(); out.push(this.math()); continue; }
      if (c === '\\') { buf += this.markupEscape(); continue; }
      if (c === '[') { // 标记里的裸方括号当文字
        buf += c; this.i++; continue;
      }
      buf += c; this.i++;
    }
    flush();
    return out;
  }

  markupEscape() {
    this.i++;
    const c = this.s[this.i];
    if (c === 'u' && this.peek(1) === '{') {
      const j = this.s.indexOf('}', this.i);
      const cp = parseInt(this.s.slice(this.i + 2, j), 16);
      this.i = j + 1;
      return String.fromCodePoint(cp);
    }
    if (c === '\n') { this.i++; return '\n'; }
    this.i++;
    return c;
  }

  math() {
    this.i++; // $
    let j = this.i, depth = 0;
    let out = '';
    while (j < this.s.length) {
      const c = this.s[j];
      if (c === '\\') { out += c + this.s[j + 1]; j += 2; continue; }
      if (c === '"') { // 公式里的字符串
        let k = j + 1;
        while (this.s[k] !== '"') { if (this.s[k] === '\\') k++; k++; }
        out += this.s.slice(j, k + 1); j = k + 1; continue;
      }
      if (c === '$' && depth === 0) break;
      out += c; j++;
    }
    this.i = j + 1;
    return { t: 'math', v: out };
  }

  ident() {
    const m = /^[A-Za-z_][\w-]*(\.[A-Za-z_][\w-]*)*/.exec(this.s.slice(this.i, this.i + 80));
    if (!m) this.err('ident expected');
    // 标识符末尾的 '-' 不算
    let id = m[0];
    while (id.endsWith('-')) id = id.slice(0, -1);
    this.i += id.length;
    return id;
  }

  hashExpr() {
    const c = this.s[this.i];
    if (c === '[') return { t: 'content', v: this.contentBlock() };
    if (c === '"') return { t: 'str', v: this.string() };
    if (c === '(') { const a = this.args(); return { t: 'group', args: a }; }
    const name = this.ident();
    return this.callTail(name);
  }

  callTail(name) {
    const node = { t: 'call', name, args: [], body: [] };
    let any = false;
    if (this.s[this.i] === '(') { node.args = this.args(); any = true; }
    while (this.s[this.i] === '[') { node.body.push(this.contentBlock()); any = true; }
    if (!any) return { t: 'ident', name };
    return node;
  }

  contentBlock() {
    this.i++; // [
    const nodes = this.markup(']');
    if (this.s[this.i] !== ']') this.err('] expected');
    this.i++;
    return nodes;
  }

  string() {
    this.i++;
    let out = '';
    while (this.s[this.i] !== '"') {
      let c = this.s[this.i];
      if (c === '\\') {
        const n = this.s[this.i + 1];
        if (n === 'u' && this.s[this.i + 2] === '{') {
          const j = this.s.indexOf('}', this.i);
          out += String.fromCodePoint(parseInt(this.s.slice(this.i + 3, j), 16));
          this.i = j + 1; continue;
        }
        out += n === 'n' ? '\n' : n === 't' ? '\t' : n;
        this.i += 2; continue;
      }
      out += c; this.i++;
    }
    this.i++;
    return out;
  }

  // (a, b, name: c)
  args() {
    this.i++; // (
    const items = [];
    for (;;) {
      this.ws();
      if (this.s[this.i] === ')') { this.i++; break; }
      // 命名参数？
      const m = /^([A-Za-z_][\w-]*)\s*:(?!:)/.exec(this.s.slice(this.i, this.i + 60));
      let name = null;
      if (m && !/^(https?)$/.test(m[1])) { name = m[1]; this.i += m[0].length; this.ws(); }
      const value = this.expr();
      items.push({ name, value });
      this.ws();
      if (this.s[this.i] === ',') { this.i++; continue; }
      if (this.s[this.i] === ')') { this.i++; break; }
      this.err('arg separator expected');
    }
    return items;
  }

  expr() {
    const parts = [this.primary()];
    for (;;) {
      this.ws();
      const c = this.s[this.i];
      if (c === '+' || c === '*' || (c === '-' && this.s[this.i + 1] === ' ')) {
        this.i++; this.ws(); parts.push({ t: 'op', v: c }); parts.push(this.primary());
      } else break;
    }
    return parts.length === 1 ? parts[0] : { t: 'expr', parts };
  }

  primary() {
    this.ws();
    const c = this.s[this.i];
    if (c === '"') return { t: 'str', v: this.string() };
    if (c === '[') return { t: 'content', v: this.contentBlock() };
    if (c === '(') return { t: 'array', items: this.args() };
    if (c === '$') return this.math();
    const num = /^-?\d+(\.\d+)?(mm|pt|em|fr|cm|%|deg|in)?/.exec(this.s.slice(this.i, this.i + 20));
    if (num) { this.i += num[0].length; return { t: 'num', v: num[0] }; }
    if (c === '#') { this.i++; return this.hashExpr(); }
    const name = this.ident();
    return this.callTail(name);
  }
}

// ── 工具：在 AST 上取参数 ──
export function arg(node, idx, name) {
  if (name) {
    const a = node.args.find((x) => x.name === name);
    if (a) return a.value;
  }
  if (idx == null) return undefined;
  const pos = node.args.filter((x) => !x.name);
  return pos[idx]?.value;
}
