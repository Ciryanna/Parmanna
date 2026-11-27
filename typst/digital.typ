// 数字版版式：屏幕阅读用。单面、无出血、左右对称边距，不管奇偶页和右页起排。
// 中文排版的基础设置交给社区包，不再手调：
//   ctyp            中文字体分工（宋/黑/楷 + 西文覆盖）、首行缩进、引号、CJK 断行空格
//   pointless-size  中文字号（五号、小四……）
//   mitex           内容里的公式统一写 LaTeX，这里转成 Typst 公式
//   hydra           页眉取当前所在的节
#import "@preview/ctyp:0.3.2": ctyp, page-grid
#import "@preview/pointless-size:0.1.3": zh
#import "@preview/mitex:0.2.7": mi, mitex
#import "@preview/hydra:0.6.3": hydra

// ── 字体 ─────────────────────────────────────────────────────────────
#let fonts = (
  song: "Noto Serif SC",
  hei: "Noto Sans SC",
  kai: "霞鶩文楷",        // LXGW WenKai（Typst 按字体里的中文名识别）
  latin: "STIX Two Text",
  math: "STIX Two Math",
)
#let latin(name) = (name: name, covers: "latin-in-cjk")
#let song = (latin(fonts.latin), fonts.song)
#let hei = (latin(fonts.hei), fonts.hei)
#let kai = (latin(fonts.latin), fonts.kai)

// ── 尺寸：五号正文，版心 40 字 ─────────────────────────────────────
#let body-size = zh(5)          // 10.5 pt
#let small-size = zh(-5)        // 9 pt
#let line-gap = 0.9em           // 行距（行间留白）：字号 10.5 pt 时行距约 20 pt
#let chars = 40

// ── 颜色：每册一个专色（沉稳系列），正文纯黑 ────────────────────────
#let ink = black
#let accent = state("accent", rgb("#1F7F7D"))
#let mix(c, p) = color.mix((c, p), (white, 100% - p), space: rgb)
#let deep(c) = color.mix((c, 72%), (black, 28%), space: rgb)
#let rule-grey = luma(78%)

#let with-accent(f) = context f(accent.get())

// ── 小部件 ───────────────────────────────────────────────────────────
// 描边标签：字和线同色，不铺底
#let chip(body, color: auto, size: small-size) = with-accent(a => {
  let c = if color == auto { deep(a) } else { color }
  box(stroke: 0.6pt + c, radius: 2pt, inset: (x: 3pt), outset: (y: 2.2pt),
    text(font: hei, size: size, weight: 500, fill: c, body))
})
#let label-text(body) = with-accent(a => text(font: hei, weight: 700, fill: deep(a), body))

// 公式：mitex 把 LaTeX 转成 Typst 公式
#let m(src) = mi(src)
#let mm(src) = block(width: 100%, above: 0.9em, below: 0.9em, align(center, mitex(src)))

// ── 文档 ─────────────────────────────────────────────────────────────
#let book(title: "", subtitle: "", volume: "", color: rgb("#1F7F7D"), author: "", typesetter: "", version: "", body) = {
  let (theme, cjk) = ctyp(
    fontset-cjk: (
      family: (
        song: (name: fonts.song, variants: ("semibold", "bold")),
        hei: (name: fonts.hei, variants: ("medium", "bold")),
        kai: (name: fonts.kai, variants: ("medium",)),
      ),
      map: (
        text: (cjk: "song", latin: "serif"),
        strong: (cjk: "hei:bold", latin: "sans"),
        emph: (cjk: "kai", latin: "serif"),
        raw: (cjk: "song", latin: "mono"),
        heading: (cjk: "hei:bold", latin: "sans"),
        title: (cjk: "song:bold", latin: "serif"),
      ),
    ),
    font-latin: (serif: fonts.latin, sans: fonts.hei, mono: "DejaVu Sans Mono"),
    // 源文件由脚本生成，段落内没有手工折行；真正的空格（如“质点 参考系”）要保留
    remove-cjk-break-space: false,
  )
  set document(title: title + " · " + volume, author: author)
  accent.update(color)
  set page(width: 185mm, height: 260mm)
  show: page-grid.with(width: chars, height: 52)
  set text(size: body-size, lang: "zh", region: "cn", fill: ink)
  show: theme
  set text(size: body-size)
  set par(leading: line-gap, spacing: line-gap, justify: true)
  show math.equation: set text(font: fonts.math, size: body-size)
  // 霞鹜文楷的弯引号是半角宽，楷体段落里的引号借用宋体
  show regex("[“”‘’]"): it => if text.font == fonts.kai or (type(text.font) == array and fonts.kai in text.font.map(f => if type(f) == dictionary { f.name } else { f })) { text(font: fonts.song, it) } else { it }
  show link: it => with-accent(a => text(fill: deep(a), it))
  set list(marker: with-accent(a => text(fill: a, "•")), indent: 0em, body-indent: 0.6em)
  set enum(indent: 0em, body-indent: 0.5em, numbering: n => with-accent(a => text(font: fonts.latin, fill: deep(a), weight: 700, str(n) + ".")))
  show list: set par(first-line-indent: 0pt)
  show enum: set par(first-line-indent: 0pt)
  show table: set par(first-line-indent: 0pt, justify: false)
  show figure: set par(first-line-indent: 0pt)

  // 页眉：左书名·册，右当前节；页脚：页码居中
  set page(
    header: context {
      if counter(page).get().first() <= 2 { return }
      set text(font: hei, size: small-size, fill: deep(accent.get()))
      grid(columns: (1fr, auto), title + " · " + volume, hydra(2, skip-starting: false))
      v(-0.4em)
      line(length: 100%, stroke: 0.4pt + rule-grey)
    },
    footer: context {
      if counter(page).get().first() <= 2 { return }
      set text(font: fonts.latin, size: small-size, fill: deep(accent.get()))
      align(center, counter(page).display())
    },
  )

  // 标题：章、节、栏目的版面由下面的 chap / lesson / column 排，heading 只负责目录、书签和页眉
  set heading(numbering: none)
  show heading.where(level: 1): it => it.body
  show heading.where(level: 2): it => it.body
  show heading.where(level: 3): it => it.body
  show heading.where(level: 4): it => block(width: 100%, above: 1.7em, below: 0.75em, sticky: true,
    text(font: hei, size: zh(-4), weight: 700, fill: ink, it.body))
  show heading.where(level: 5): it => with-accent(a => block(width: 100%, above: 1.2em, below: 0.6em, sticky: true,
    text(font: hei, size: body-size, weight: 700, fill: deep(a), it.body)))
  show heading.where(level: 6): it => block(width: 100%, above: 1em, below: 0.5em, sticky: true,
    text(font: hei, size: body-size, weight: 500, fill: ink, it.body))

  body
}

// ── 封面与目录 ───────────────────────────────────────────────────────
#let cover(title: "", subtitle: "", volume: "", author: "", typesetter: "", version: "", date: "") = page(margin: 0pt, header: none, footer: none, with-accent(a => {
  place(top, rect(width: 100%, height: 9mm, fill: a))
  place(bottom, rect(width: 100%, height: 9mm, fill: a))
  pad(x: 24mm, top: 62mm, {
    set par(first-line-indent: 0pt, justify: false)
    text(font: hei, size: zh(-3), weight: 500, fill: deep(a), subtitle)
    v(6mm)
    text(font: fonts.song, size: 34pt, weight: 700, fill: ink, title)
    v(5mm)
    text(font: fonts.song, size: zh(1), weight: 600, fill: a, volume)
    v(1fr)
  })
  place(bottom + left, dx: 24mm, dy: -30mm, {
    set par(first-line-indent: 0pt)
    set text(font: hei, size: zh(-4), fill: deep(a))
    grid(row-gutter: 0.9em, [编著　#author], [排版　#typesetter], [数字版 #version　#date])
  })
}))

#let contents() = {
  page(header: none, footer: none, {
    set par(first-line-indent: 0pt, justify: false)
    with-accent(a => text(font: fonts.song, size: zh(2), weight: 700, "目　录"))
    v(1.2em)
    show outline.entry.where(level: 1): it => with-accent(a => block(above: 1.4em, below: 0.6em,
      text(font: hei, size: zh(-4), weight: 700, fill: deep(a), link(it.element.location(), it.body()))))
    show outline.entry.where(level: 2): it => block(above: 0.55em, below: 0pt, link(it.element.location(),
      grid(columns: (1fr, auto), column-gutter: 1em, it.body(), text(font: fonts.latin, it.page()))))
    outline(title: none, depth: 2, indent: 1.5em)
  })
}

// ── 正文部件 ─────────────────────────────────────────────────────────
// 章、节、栏目、资源块
#let chap(label, title) = {
  pagebreak(weak: true)
  with-accent(a => block(width: 100%, above: 0pt, below: 2.4em, {
    set par(first-line-indent: 0pt, justify: false)
    // 目录和书签用的标题（带“第一章”），版面上不显示
    place(hide(heading(level: 1, if label == "" { title } else [#label#h(1em)#title])))
    v(16mm)
    if label != "" { text(font: hei, size: zh(-3), weight: 500, fill: a, label); v(0.5em) }
    text(font: fonts.song, size: zh(1), weight: 700, fill: ink, title)
    v(0.6em)
    line(length: 32mm, stroke: 1.6pt + a)
  }))
}

#let lesson(number, title, url: none) = {
  pagebreak(weak: true)
  with-accent(a => block(width: 100%, above: 0pt, below: 1.6em, {
    set par(first-line-indent: 0pt, justify: false)
    // 节号用专色黑体；同一个标题同时进目录、书签和页眉
    text(font: fonts.song, size: zh(3), weight: 700, fill: ink,
      heading(level: 2, [#text(font: hei, weight: 700, fill: a, number)#h(0.7em)#title]))
    if url != none {
      v(0.3em)
      text(font: hei, size: small-size, fill: deep(a), [在线版与更多资源：#link(url)[#url]])
    }
  }))
}

#let column(number, name) = with-accent(a => block(width: 100%, above: 2.2em, below: 1.1em, sticky: true, {
  set par(first-line-indent: 0pt, justify: false)
  text(font: fonts.latin, size: zh(4), weight: 700, fill: a, number)
  h(0.6em)
  text(font: hei, size: zh(4), weight: 700, fill: deep(a), heading(level: 3, outlined: false, name))
  v(-0.3em)
  line(length: 100%, stroke: 0.5pt + mix(a, 45%))
}))

#let item-title(body) = heading(level: 4, outlined: false, bookmarked: false, body)
#let sub-title(level, body) = heading(level: level, outlined: false, bookmarked: false, body)

// 资源块的信息行：类型、用时、环节、对标做成标签，链接单独一行
#let meta-line(chips: (), time: none) = block(above: 0.4em, below: 0.7em, {
  set par(first-line-indent: 0pt, justify: false)
  chips.filter(c => c != none).map(c => chip(c)).join(h(0.5em))
  if time != none { h(0.6em); text(font: hei, size: small-size, fill: luma(30%), time) }
})
#let link-line(url, label, search: false) = block(above: 0.4em, below: 0.8em, {
  set par(first-line-indent: 0pt, justify: false)
  set text(size: small-size)
  if search { chip[检索链接]; h(0.5em) } else { chip[直达]; h(0.5em) }
  link(url, label)
})
#let info-line(key, body) = block(above: 0.3em, below: 0.5em, {
  set par(first-line-indent: 0pt, justify: false)
  set text(size: small-size)
  label-text(key)
  h(0.6em)
  body
})

// 提示块：问题链、设计意图、对标重难点、解答……只描左边线，不铺底
#let callout(kind, body) = with-accent(a => {
  let c = if kind == "解答" { luma(35%) } else { a }
  block(width: 100%, above: 1em, below: 1em, inset: (left: 0.9em, y: 0.15em),
    stroke: (left: 1.4pt + c), breakable: true, {
      set par(first-line-indent: 0pt, justify: true)
      set text(font: kai)
      block(above: 0pt, below: 0.55em, text(font: hei, size: small-size, weight: 700, fill: deep(c), kind))
      body
    })
})

// 问题链：Q1、Q2 标号
#let qchain(kind, ..items) = with-accent(a => block(width: 100%, above: 1em, below: 1em, inset: (left: 0.9em, y: 0.15em),
  stroke: (left: 1.4pt + a), breakable: false, {
    set par(first-line-indent: 0pt, justify: true)
    block(above: 0pt, below: 0.6em, text(font: hei, size: small-size, weight: 700, fill: deep(a), kind))
    set text(font: kai)
    grid(columns: (2.4em, 1fr), row-gutter: 0.75em,
      ..items.pos().enumerate().map(((i, it)) => (
        text(font: fonts.latin, size: small-size, weight: 700, fill: a, baseline: -0.05em, "Q" + str(i + 1)),
        it,
      )).flatten())
  }))

// 图：按节编号
#let fig-counter = counter("lesson-figure")
#let tbl-counter = counter("lesson-table")
#let fig(path, width: 80%, caption) = block(width: 100%, above: 1.2em, below: 1.2em, breakable: false, {
  set par(first-line-indent: 0pt, justify: false)
  fig-counter.step()
  align(center, image(path, width: width))
  v(0.5em)
  align(center, text(size: small-size, [#label-text[图#h(0.25em)#context fig-counter.display()]#h(0.6em)#caption]))
})

// 表：三线表，表头专色深调；列宽按毫米比例分配到版心
#let tbl(widths: none, caption: none, header: (), rows: ()) = block(width: 100%, above: 1em, below: 1.2em, {
  set par(first-line-indent: 0pt, justify: false)
  if caption != none {
    tbl-counter.step()
    align(center, text(size: small-size, [#label-text[表#h(0.25em)#context tbl-counter.display()]#h(0.6em)#caption]))
    v(0.2em)
  }
  let n = header.len()
  let cols = if widths != none { widths.map(w => w * 1fr) } else { (1fr,) * n }
  let total = if widths != none { widths.sum() } else { 160 }
  let w = if total < 145 { total / 160 * 100% } else { 100% }
  set text(size: small-size)
  set par(leading: 0.75em)
  align(center, block(width: w, with-accent(a => table(
    columns: cols,
    stroke: (x, y) => (
      top: if y == 0 { 0.9pt + ink } else if y == 1 { 0.45pt + ink } else { 0.3pt + rule-grey },
      bottom: none, left: none, right: none,
    ),
    inset: (x: 4pt, y: 5.5pt),
    align: (x, y) => if y == 0 { center + horizon } else { left + top },
    table.header(..header.map(h => text(font: hei, weight: 700, fill: deep(a), h))),
    ..rows.flatten(),
    table.hline(stroke: 0.9pt + ink),
  ))))
})

// 选项：不加项目符号
#let options(..items) = block(above: 0.5em, below: 0.8em, {
  set par(first-line-indent: 0pt)
  grid(row-gutter: 0.75em, ..items.pos())
})

// 课标条目编号
#let code(body) = text(font: fonts.latin, weight: 700, body)

// 自动生成的附录：素材索引
#let index-table(rows) = with-accent(a => {
  set par(first-line-indent: 0pt, justify: false)
  set text(size: small-size)
  table(
    columns: (3.2em, 1fr, 4.2em, 1.4fr),
    stroke: (x, y) => (top: if y == 0 { 0.9pt + ink } else if y == 1 { 0.45pt + ink } else { 0.3pt + rule-grey }, bottom: none, left: none, right: none),
    inset: (x: 4pt, y: 4.5pt),
    table.header(..("节", "素材", "类型", "链接").map(h => text(font: hei, weight: 700, fill: deep(a), h))),
    ..rows.flatten(),
    table.hline(stroke: 0.9pt + ink),
  )
})
