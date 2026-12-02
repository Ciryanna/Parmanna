// 小块：大块（一个 ## 标题下的内容）里面还能单独选用的小单元。
// 不改内容文件，按现有的写法标记自动拆；栏目表（schema/columns.yml）里用“细分”指定怎么拆：
//   标记    教学流程：一个环节里，下面这些各是一个小块
//             - ### / #### 小标题（探究任务、演示、拓展、活动……）
//             - 以粗体引导语开头的段落（“**情境导入 A 中华传统文化**：……”“**小结**：……”）
//             - “问题链”“设计意图”“对标重难点”引用块
//             - 开头没有标记的正文段（每自然段自成一小块）
//           图、公式、表跟着前面的文字留在同一小块里。
//           小标题开头的小块（如探究任务）里再出现的粗体引导语（如“**演示……**：”）算它的内容，
//           只有小结、作业、师生对话这类整个环节层面的引导语才另起一块。
//   表行    学情分析：表里每一行（每条迷思或前概念）
//   列表项  重点难点：每一条（K1、N1、策略 n）
//   段落    物理学史与拓展：每一段
// 拆出来少于 2 个的大块不拆。

// 这些引导语即使出现在小标题开头的小块里，也另起一块
const STAGE_LEVEL = /^(小结|作业|回扣|追问|核心问题|当堂|课堂练习|实践|结论|总结|师生对话|情境导入|情境迁移|拓展|板书|布置)/;

const isFigure = (p) => p.type === 'paragraph' && p.children.find((k) => !(k.type === 'text' && !k.value.trim()))?.type === 'image';
const isTableCaption = (p) => p.type === 'paragraph' && p.children[0]?.type === 'text' && /^表[：:]/.test(p.children[0].value);
const clip = (s, n) => { const t = s.replace(/\s+/g, ' ').trim(); return t.length > n ? t.slice(0, n) + '…' : t; };

export function splitSubs(mode, block, src, plain) {
  const slice = (nodes) => src.slice(nodes[0].position.start.offset, nodes.at(-1).position.end.offset);
  const fromNodes = (u) => ({ title: clip(u.title, 40), nodes: u.nodes, md: slice(u.nodes), text: u.nodes.map(plain).join('\n').replace(/[ \t]+/g, ' ').trim(), kind: u.kind });
  const splitParas = (nodes) => {
    const units = [], pre = [];
    let cur = null;
    for (const nd of nodes) {
      if (nd.type === 'paragraph' && !isFigure(nd) && !isTableCaption(nd)) { cur = { kind: 'para', title: plain(nd), nodes: [nd] }; units.push(cur); }
      else if (cur) cur.nodes.push(nd);
      else pre.push(nd);
    }
    if (pre.length && units.length) units[0].nodes.unshift(...pre);
    return units;
  };

  if (mode === '标记') {
    const marker = (nd) => {
      if (nd.type === 'heading' && (nd.depth === 3 || nd.depth === 4)) return { kind: 'heading', title: plain(nd).trim() };
      if (nd.type === 'blockquote') {
        const s = nd.children[0]?.children?.[0];
        if (s?.type === 'strong') {
          const k = plain(s).trim().replace(/[：:]$/, '');
          if (/问题/.test(k)) return { kind: 'quote', title: '问题链' };
          if (k === '设计意图' || k === '对标重难点') return { kind: 'quote', title: k };
        }
        return null;
      }
      if (nd.type === 'paragraph' && nd.children[0]?.type === 'strong') {
        const next = nd.children[1];
        if ((next?.type === 'text' && /^[：:]/.test(next.value)) || nd.children.length === 1) return { kind: 'lead', title: plain(nd.children[0]).trim().replace(/[：:]$/, '') };
      }
      return null;
    };
    const units = [], lead = [];
    let cur = null;
    for (const nd of block.nodes) {
      const m = marker(nd);
      let start = false;
      if (m) start = !cur || m.kind !== 'lead' || cur.kind !== 'heading' || STAGE_LEVEL.test(m.title);
      if (start) { cur = { kind: m.kind, title: m.title, nodes: [nd] }; units.push(cur); }
      else if (cur) cur.nodes.push(nd);
      else lead.push(nd);   // 开头没有标记的节点按自然段拆成小块
    }
    if (lead.length) units.unshift(...splitParas(lead));
    if (units.length < 2) return [];
    return units.map(fromNodes);
  }

  if (mode === '表行') {
    const table = block.nodes.find((n) => n.type === 'table');
    if (!table || table.children.length < 3) return [];
    const lines = src.split('\n');
    const at = (n) => (lines[n.position.start.line - 1] || '').replace(/\r$/, '');
    const [head, ...rows] = table.children;
    const heads = head.children.map((c) => plain(c).trim());
    let ti = heads.findIndex((h) => /迷思|内容/.test(h));
    if (ti < 0) ti = Math.min(1, heads.length - 1);
    return rows.map((r) => ({
      title: clip(plain(r.children[ti]), 30), kind: 'row', table, row: r, head,
      md: [at(head), (lines[table.position.start.line] || '').replace(/\r$/, ''), at(r)].join('\n'),
      text: r.children.map(plain).join(' ').trim(),
    }));
  }

  if (mode === '列表项') {
    const list = block.nodes.length === 1 && block.nodes[0].type === 'list' ? block.nodes[0] : null;
    if (!list || list.children.length < 2) return [];
    return list.children.map((li, i) => {
      const p = li.children[0];
      const code = p?.children?.[0]?.type === 'strong' ? plain(p.children[0]).trim() : (list.ordered ? `${(list.start ?? 1) + i}.` : '');
      const text = plain(li).trim();
      return { title: clip(`${code} ${text.replace(code, '').trim()}`, 28), kind: 'item', li, list, index: i, md: src.slice(li.position.start.offset, li.position.end.offset), text };
    });
  }

  if (mode === '段落') {
    const units = splitParas(block.nodes);
    if (units.length < 2) return [];
    return units.map(fromNodes);
  }
  return [];
}
