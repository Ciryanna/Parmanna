// 《高中物理教学举要》版式组件 · 数字版。
// 由第一版印刷书的 book.typ 原样移植（组件、字号、20 pt 行距网格、中西文处理都不变），只改了：
//   单面（页眉左章右节、页码和书口章标固定在右侧，章导页不强制右页，没有空白页和出血）；
//   仿宋换成开源的朱雀仿宋（引号借用思源宋体的全角引号）；专色由编译参数 --input accent=… 传入。
// 源文件由 scripts/build-typst.mjs 从 content/ 生成，不要手改生成物。

#import "@preview/mitex:0.2.7": mi  // 内容里的公式写 LaTeX

// ── 字体 ─────────────────────────────────────────────────────────────
// 中文：思源宋体（正文）+ 思源黑体（标题、标签）——同一套设计，字面高度一致，开源许可可商用出版。
// 仿宋（提问、解答、设计意图）思源系列没有，暂用系统仿宋；正式出版前需确认授权或换方正仿宋。
// 西文：STIX Two Text，只管拉丁字母与数字（covers: "latin-in-cjk"），
// 引号、破折号等中西共用的标点交给段落本身的中文字体。
#let roman = "STIX Two Text"
#let latin = (name: roman, covers: "latin-in-cjk")
// 末位补 STIX Two Text/Math 作缺字后备（如 ≠、ₚ 等思源宋体没有的符号），避免回退到系统其他字体。
#let song = (latin, "Noto Serif SC", "STIX Two Text", "STIX Two Math")
#let hei = "Noto Sans SC"
#let quotes-song = (name: "Noto Serif SC", covers: regex("[“”‘’]"))
#let fang = (latin, quotes-song, "Zhuque Fangsong (technical preview)", "Noto Serif SC", "STIX Two Text", "STIX Two Math")
#let title-song = "Noto Serif SC"
#let title-weight = 600
// 公式字体：STIX Two Math，与正文西文 STIX Two Text 同一风格。
#let math-font = "STIX Two Math"
#let ink = luma(8%)

// 各字体汉字字面的视觉中心（基线以上，单位 em，按字体文件实测）。行内图标据此对准文字。
// 思源宋体与思源黑体字面中心相同（0.382 / 0.379 em），黑体与宋体同行无需再下移。
#let mid = (song: 0.382em, fang: 0.342em, hei: 0.379em, roman: 0.307em)
#let hei-drop = 0em

// ── 分册专色（book.yml 的“专色”）────────────────────────────────────
#let accent = rgb(sys.inputs.at("accent", default: "#1F7F7D"))
// 标识也跟着分册色：build-typst.mjs 按分册生成带色的 SVG，用 --input 传进来
#let logo-icon = sys.inputs.at("logo-icon", default: "/logo/logo-icon.svg")
#let logo-horizontal = sys.inputs.at("logo-horizontal", default: "/logo/logo-horizontal.svg")

// 专色及其网点浅色：深调用于正文中的专色文字，两档浅色用于底色块和细线。
#let accent-dark = color.mix((accent, 70%), (black, 30%), space: rgb)
#let tint = color.mix((accent, 9%), (white, 91%), space: rgb)
#let tint-mid = color.mix((accent, 26%), (white, 74%), space: rgb)
#let rule-grey = luma(72%)

// ── 字号、行距、标题留白 ─────────────────────────────────────────────
#let type-size = (body: 10.5pt, table: 9.5pt, auxiliary: 9pt,
  major: 14pt, minor: 11pt, section: 24pt, chapter: 31pt)
#let line-height = (body: 20pt, table: 16pt, auxiliary: 14pt)
// 标题前后间距按基线差设定：标题到下一行正文 = 20 pt（一行），上一行正文到标题 = 30 pt（一行半）。
#let heading-space = (major: (before: 24pt, after: 11pt),
  minor: (before: 30pt - 0.88 * 11pt, after: 20pt - 0.88 * 10.5pt),
  label: (before: 30pt - 0.88 * 10.5pt, after: 20pt - 0.88 * 10.5pt))
#let leading-for(size, height) = height - 0.88 * size

// ── 字格 ─────────────────────────────────────────────────────────────
// 版心宽正好 43 个正文字（43 × 10.5 pt = 451.5 pt），纯中文行不必拉伸，各行汉字上下成列。
// 缩进、悬挂、标签栏一律取整字；西文、数字、粗体段首提示的宽度向上取整到整字，
// 其后的汉字回到字格上（相当于排版软件“框架网格”的西文字距自动调整）。
#let grid-chars = 43
#let text-width = grid-chars * type-size.body
// 西文、数字、行内公式相对汉字上移的量：汉字视觉中心比西文数字高约 0.05 字，上移 0.4 pt 使中英混排的视觉重心接近。
#let latin-lift = 0.4pt
#let side-margin = (210mm - text-width) / 2
#let snap(body, align-to: left, pad: 0em) = context {
  let unit = 1em.to-absolute()
  let w = measure(body).width + pad.to-absolute()
  box(width: calc.ceil(w / unit - 0.02) * unit, align(align-to, body))
}

// ── 工具 ─────────────────────────────────────────────────────────────
// 取出内容中的纯文字，用于拆分标号与标题。
#let plain(it) = {
  if type(it) == str { return it }
  if it == none { return "" }
  if it.has("text") { return it.text }
  if it.has("children") {
    let parts = it.children.map(plain)
    return if parts.len() == 0 { "" } else { parts.join() }
  }
  if it.has("body") { return plain(it.body) }
  if it.func() == [ ].func() { return " " }
  ""
}
// 出版规范：独立成行的标题和标签末尾不加冒号。
#let trim-colon(s) = s.trim().trim("：", at: end).trim(":", at: end).trim()

// 与宋体、仿宋同行的黑体文字：只在视觉上下移到与宋体同一高度（move 不参与排版，不改行距）。
// 宽度取整到整字，后面的汉字仍落在字格上；结尾冒号不被压窄。
// 整段加粗的长句（超过 18 字宽）不装盒，允许自然换行；否则会溢出版心。
#let hei-inline(body, size: 1em, fill: accent-dark, weight: 700) = context {
  let t = text(font: hei, size: size, weight: weight, fill: fill, body)
  if measure(t).width > 18 * 1em.to-absolute() { t }
  else { snap(box(move(dy: hei-drop, t))) }
}

// 行内图形：视觉中心对准所在行文字的字面中心 c（基线以上）。
// 占位盒从基线起、高 2c，图形居中浮放其上：既对准字面中心，又不伸到基线以下，不会撑大行距。
#let inline-mark(c, body, width: auto) = context {
  let w = if width == auto { measure(body).width } else { width }
  box(width: w, height: 2 * c, place(center + horizon, body))
}

// ── 小图标：全部用矢量图形绘制，不依赖符号字体 ──────────────────────
#let clock-icon(size: 8pt, color: accent) = box(width: size, height: size, {
  place(circle(radius: size / 2, stroke: 0.7pt + color))
  place(line(start: (size / 2, size / 2), end: (size / 2, 0.2 * size), stroke: 0.7pt + color))
  place(line(start: (size / 2, size / 2), end: (0.74 * size, size / 2), stroke: 0.7pt + color))
})

#let diamond-icon(size: 6pt, color: accent) = box(width: size, height: size,
  polygon(fill: color, stroke: none, (size / 2, 0pt), (size, size / 2), (size / 2, size), (0pt, size / 2)))

// 圆形问号图标，用于“核心问题链”。
#let ask-icon(size: 12pt) = circle(radius: size / 2, fill: accent, stroke: none,
  align(center + horizon, text(font: hei, size: 0.72 * size, weight: 700, fill: white, "?")))

// 圆圈序号（白底黑字细圈），用于突破策略；不用反白，印刷更稳。
#let circled(n, size: 11pt) = circle(radius: size / 2, fill: white, stroke: 0.6pt + ink,
  align(center + horizon, text(font: roman, size: 0.74 * size, weight: 400, fill: ink,
    baseline: -0.04em, str(n))))

// 实心与描边两种小标签。line 为所在行的字体（song / fang / hei），决定对齐高度。
// filled: true 实心 / false 描边 / "tint" 浅底专色字。
#let chip(body, filled: true, size: 8.5pt, line: "song") = inline-mark(mid.at(line), box(
  fill: if filled == "tint" { tint-mid } else if filled == true { accent } else { white },
  stroke: if filled == false { 0.6pt + accent } else { none },
  inset: (x: 3.5pt), outset: (y: 2.2pt), radius: 2pt,
  move(dy: -0.8pt, text(font: hei, size: size, weight: 700, fill: if filled == true { white } else { accent-dark }, body))))

// ── 正文样式 ─────────────────────────────────────────────────────────
#let main-copy(body, font: song, indent: 2em, hanging: 0pt, justify: true) = {
  set text(font: font, size: type-size.body, weight: 400, fill: ink)
  set par(first-line-indent: (amount: indent, all: true), hanging-indent: hanging,
    leading: leading-for(type-size.body, line-height.body),
    spacing: leading-for(type-size.body, line-height.body), justify: justify)
  body
}

#let auxiliary-copy(body, font: song) = {
  set text(font: font, size: type-size.auxiliary, weight: 400, fill: ink)
  set par(first-line-indent: 0pt, justify: false,
    leading: leading-for(type-size.auxiliary, line-height.auxiliary),
    spacing: leading-for(type-size.auxiliary, line-height.auxiliary))
  body
}

#let minor-frame(body) = block(width: 100%,
  above: heading-space.minor.before, below: heading-space.minor.after, sticky: true)[
  #set par(first-line-indent: 0pt, justify: false)
  #body
]

// ── 页眉、书口章标 ───────────────────────────────────────────────────
// chapter-opener 与 section-title 各放一条 metadata，页眉从这里取当前章、节。
#let current(label-name) = {
  let here-page = here().page()
  let all = query(label-name)
  let on-page = all.filter(m => m.location().page() == here-page)
  let before = all.filter(m => m.location().page() < here-page)
  if on-page.len() > 0 { on-page.first().value }
  else if before.len() > 0 { before.last().value }
  else { none }
}

#let thumb-tab(chapter: "1", inverted: false) = place(top + right, dy: 38mm,
  block(width: 9mm, height: 20mm, fill: if inverted { white } else { accent },
    radius: (top-left: 3pt, bottom-left: 3pt),
    align(center + horizon, text(font: hei, size: 13pt, weight: 700,
      fill: if inverted { accent } else { white }, chapter))))

// ── 字排：两套 ───────────────────────────────────────────────────────
// 数字版默认用 Typst 自带的排法（标点挤压、中西文间距、避头尾），再补几条小修正：native-typography。
// 第一版印刷书用的是手工调的一整套规则（全身标点、西文数字取整到整字、关系符间距等），
// 为了严格的字格对齐；留在 print-typography，印刷第二版要用时编译加 --input typography=print。
#let typography = sys.inputs.at("typography", default: "native")

#let print-typography(body) = {
  // 行内公式按真实包围盒取高：带分式的行自然撑高，不与上下行重叠（不含公式的行仍严格 20 pt）。
  show math.equation: set text(font: math-font)
  show math.equation.where(block: true): set text(top-edge: "bounds", bottom-edge: "bounds")
  // 根号、分式里有自己画的横线（根号顶线、分数线），横线不跟文字基线一起上移；
  // 在这两处取消 0.4 pt 的上移，否则字形比横线高 0.4 pt，根号顶端会“翘”出一个台阶。
  show math.root: set text(baseline: 0pt)
  show math.frac: set text(baseline: 0pt)
  // 矮的行内公式（没有分式、根号、大括号）按正文字高取边，行距仍是 20 pt；高的才按真实包围盒撑高。
  show math.equation.where(block: false): it => context {
    // 行内公式不在行尾断开（避免“= 1 m/s²”“s”落到下一行行首）；特别长的才允许断行
    let m = measure({ set text(top-edge: "bounds", bottom-edge: "bounds"); it })
    let eq = if m.height < 15pt { set text(top-edge: 0.88em, bottom-edge: 0.12em); it }
      else { set text(top-edge: "bounds", bottom-edge: "bounds"); it }
    // 公式整体上移，公式里的字符串（单位 "Ω" "℃" 等）不再被下面的西文符号规则二次上移
    // 用文字样式的 baseline 上移（而不是 move），这样公式里被文字规则处理的符号不会叠加成两倍
    let eq = { set text(baseline: -latin-lift); eq }
    if m.width < 0.25 * text-width { box(eq) } else { eq }
  }
  show regex("——"): it => box(text(font: "Noto Serif SC", it))
  // 文本里的负号/减号（U+2212）用西文字体：CJK 字体里它占全角，后面会空出一截
  show regex("−"): it => [\u{2060}#text(font: roman, baseline: -latin-lift, it)\u{2060}]
  // 正号与后面的数字不分行（+2/3）
  show regex("[+＋]"): it => [#it\u{2060}]
  // latin-run 之外的西文符号（希腊字母、Ω、℃、°、′、间隔号、短横、括号）同样上移，与相邻数字、字母一致
  show regex("[ΩΔαβγμΣ℃°′·–()\\[\\]]"): it => text(baseline: -latin-lift, it)
  // 文本里的等号、近似号、不等号：统一为西文字体，两侧留与公式中关系符相同的间距（0.278 em），
  // 吃掉原有的空格，避免“有的紧贴、有的空一截”；全角＝改成半角。
  show regex("[ \u{a0}\u{3000}]?[=＝≈≠≤≥][ \u{a0}\u{3000}]?"): it => {
    let c = it.text.trim(regex("[ \u{a0}\u{3000}]"))
    // 关系符连同两侧空隙作成一个不可拆的整体，并用词连接符与前后粘住：行首、行尾都不会只剩一个“=”
    [\u{2060}] + box({
      h(0.278em, weak: false)
      text(font: math-font, tracking: 0pt, baseline: -latin-lift, if c == "＝" { "=" } else { c })
      h(0.278em, weak: false)
    }) + [\u{2060}]
  }
  // 间隔号 · 前后不断行（kg·m/s、牛·米）
  show regex("·"): it => [\u{2060}#it\u{2060}]
  // 文本里两侧带空格的减号（二元运算）：与公式中的二元运算符同样的间距（0.222 em）
  show regex("[ \u{a0}]−[ \u{a0}]"): it => {
    [\u{2060}] + box({
      h(0.222em, weak: false)
      text(font: roman, tracking: 0pt, "−")
      h(0.222em, weak: false)
    }) + [\u{2060}]
  }
  // 单位里的斜线（m/s、V·m/(A·T)）前后不断行
  show regex("/"): it => [\u{2060}#it\u{2060}]
  // 解答等带字距的文字里，Unicode 上标（10⁻¹⁹）不要被字距拉开
  show regex("[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]+"): it => text(tracking: 0pt, it)
  // 中文引号：思源字体默认给的是西文式窄引号，开启 fwid 取全角中文引号（仿宋本身即全角，不受影响）。
  show regex("[“”‘’]"): set text(features: ("fwid",))
  // 标点挤压只在不破坏字格时做：后引号接句读（”，”。”、”；”：”）”》）时两者各压半字，合占一字。
  // 其余标点一律全身（一字宽），保证汉字上下成列。
  let fw(c) = text(features: ("fwid",), c)
  // 后引号不得落到行首、前引号不得留在行尾：用词连接符（U+2060）粘住相邻字符
  show regex("[”’]"): it => [\u{2060}#it]
  show regex("[“‘]"): it => [#it\u{2060}]
  show regex("[”’][，。；：、）》]"): it => {
    let cs = it.text.clusters()
    [\u{2060}] + box(width: 0.5em, fw(cs.at(0))) + [\u{2060}] + box(width: 0.5em, cs.at(1))
  }
  // 数字、年代范围的短杠（16–17 世纪）用西文字体的 en dash，保持半字宽。
  show "–": set text(font: roman)
  // 正文中的西文、数字（含单位）：宽度连同两侧空隙取整到整字，其后的汉字回到字格上；不拆行。
  // 紧挨中文标点的一侧不留空（如“（1602）”“km，”），空隙放到另一侧。
  // 只作用于 10.5 pt 宋体、仿宋正文；黑体标签（K1、N1、探究任务 1、段首提示）整体已按整字取齐，
  // 内部西文保持自然宽度、左对齐，同类标签才能上下对齐。标题、表格、短注也不受影响。
  let latin-run = "[A-Za-z0-9][A-Za-z0-9.,/×⁰¹²³⁴⁵⁶⁷⁸⁹⁻%°+=\\-–\\s]*[A-Za-z0-9%°–]|[A-Za-z0-9]"
  show regex("[（《“]?\\s?(?:" + latin-run + ")\\s?[，。、；：？！）》”]?"): it => context {
    let fam = lower(repr(text.font))
    let body-size = calc.abs(text.size.to-absolute() - type-size.body) < 0.01pt
    if not body-size or fam.starts-with("\"noto sans") or fam.starts-with("(\"noto sans") or not (fam.contains("serif sc") or fam.contains("fangsong")) { return it }
    let m = it.text.match(regex("^([（《“]?)(\\s*)(.*?)(\\s*)([，。、；：？！）》”]?)$"))
    let (pre, lead, inner, trail, post) = m.captures
    let unit = 1em.to-absolute()
    let w = measure(inner).width
    // 两侧都挨着汉字、且取整后每侧空隙仍在 0.15～0.35 字之间时，取整到整字（保字格）；
    // 否则用自然空隙：挨汉字一侧 1/4 字，挨中文标点或范围短杠一侧不留空。各处空隙看起来一致。
    if pre == "" and post == "" and not inner.ends-with("–") and w <= 4 * unit {
      let n = calc.round((w + 0.5 * unit) / unit)
      let extra = n * unit - w
      if extra >= 0.3 * unit and extra <= 0.7 * unit { return box(width: n * unit, align(center, text(baseline: -latin-lift, inner))) }
    }
    // 其余情况交给 Typst 自带的中西文间距（cjk-latin-spacing，约 1/4 字）：
    // 只在汉字与西文之间加，挨标点、行首段首都不加；串内空格改为不断行空格，数字与单位不拆开。
    // 原稿在西文前后本来有空格（如公式后的“ s”）时保留一个普通空格。
    pre + (if lead != "" { if lead.contains("\u{a0}") { "\u{a0}" } else { " " } }) + text(baseline: -latin-lift, inner.replace(" ", "\u{a0}").replace("/", "/\u{2060}")) + (if trail != "" { if trail.contains("\u{a0}") { "\u{a0}" } else { " " } }) + post
  }
  // 汉字之间的西文空格（如“演示 雄鹰”“情境迁移 空间站”）改为一个字宽，保持字格。
  show regex("\\p{Han} \\p{Han}"): it => context {
    let body-size = calc.abs(text.size.to-absolute() - type-size.body) < 0.01pt
    if not body-size { return it }
    let cs = it.text.clusters()
    cs.at(0) + h(1em) + cs.at(2)
  }
  body
}

#let native-typography(body) = {
  show math.equation: set text(font: math-font)
  // 以下是自带排法的几处小修正（对应 Typst 中文排版差距清单里的已知缺口）。
  // 1. 间隔号不放行首（typst#6774）：前面粘一个词连接符。
  show "·": it => [\u{2060}#it]
  // 2. 减号 U+2212：中文字体里它是全角，前后会空一大截，改用西文字体。
  show "−": set text(font: roman)
  // 3. 西文、数字和行内公式相对汉字上移 0.4 pt：汉字字面中心比西文数字高约 0.05 字。
  //    只作用于 10.5 pt 的宋体、仿宋正文；黑体标签、表格、短注里的西文不动（它们另有对齐）。
  show regex("[A-Za-z0-9]+"): it => context {
    let fam = lower(repr(text.font))
    if calc.abs(text.size.to-absolute() - type-size.body) < 0.01pt and (fam.contains("serif sc") or fam.contains("fangsong")) { text(baseline: -latin-lift, it) } else { it }
  }
  // 4. 短的行内公式不在行尾断开（“1.3 ×”和“10⁴ km”不能分居两行）；特别长的才允许断。
  show math.equation.where(block: false): it => context {
    let eq = { set text(baseline: -latin-lift); it }
    if measure(eq).width < 0.25 * text-width { box(eq) } else { eq }
  }
  // 根号、分式里自己画的横线不跟着文字上移，否则字形比横线高 0.4 pt，根号顶端会翘出一个台阶。
  show math.root: set text(baseline: 0pt)
  show math.frac: set text(baseline: 0pt)
  // 行内公式与汉字之间的中西间距（typst#2703）在生成 Typst 源文件时补，见 scripts/lib/to-typst.mjs。
  body
}

// title：PDF 文档标题，如 "高中物理教学举要·人教版必修一"。用法：#show: book.with(title: "…")
// online：单节 PDF 页脚左侧的“在线版”链接
#let book(body, title: "高中物理教学举要", author: "刘霄骁", online: none) = {
  set document(title: title, author: author)
  set text(font: song, size: type-size.body, weight: 400, lang: "zh", region: "CN",
    fill: ink, top-edge: 0.88em, bottom-edge: 0.12em,
    hyphenate: false, cjk-latin-spacing: auto)
  // 10.5 pt 正文的实测基线间距为 20 pt，换段保持同一间距。
  set par(justify: true, leading: leading-for(type-size.body, line-height.body),
    spacing: leading-for(type-size.body, line-height.body),
    first-line-indent: (amount: 2em, all: true))
  set page(width: 210mm, height: 285mm,
    margin: (x: side-margin, top: 23mm, bottom: 23mm),
    header-ascent: 7mm, footer-descent: 8mm,
    background: context {
      let ch = current(<running-chapter>)
      if ch != none { thumb-tab(chapter: ch.digit) }
    },
    header: context {
      let ch = current(<running-chapter>)
      let sec = current(<running-section>)
      set par(first-line-indent: 0pt, justify: false)
      let left-label = if ch != none { ch.header }
      let right-label = if sec != none and sec.header != left-label { sec.header }
      if left-label != none or right-label != none {
        block(width: 100%, inset: (bottom: 4pt), stroke: (bottom: 0.5pt + tint-mid),
          text(font: song, size: 8pt, fill: luma(40%), grid(columns: (1fr, auto), left-label, right-label)))
      }
    },
    footer: context {
      set par(first-line-indent: 0pt, justify: false)
      let num = text(font: roman, size: 9pt, weight: 700, fill: accent-dark, counter(page).display())
      let mark = box(width: 10mm, height: 1.2pt, baseline: -2.6pt, fill: accent)
      grid(columns: (1fr, auto), align: (left, right),
        if online != none { link(online, box(image(logo-icon, width: 10pt), baseline: 2.4pt) + h(4pt) + text(font: hei, size: 8pt, fill: luma(45%))[在线版与更多资源]) },
        mark + h(5pt) + num)
    })
  show heading: it => it.body
  // 段首提示（情境导入、师生对话、质点：等）：专色深调粗黑体，下移到宋体高度。
  show strong: it => hei-inline(it.body)
  show: if typography == "print" { print-typography } else { native-typography }
  body
}

// PDF 书签：标题的可视版式用了 context/grid，书签取不到文字，所以另放一个零占位的隐藏标题专门给书签用；
// 可视标题自己不进书签（bookmarked: false）。
#let bookmark(level, title) = place(top + left, box(width: 0pt, height: 0pt, clip: true, heading(level: level, numbering: none, text(size: 1pt, title))))

// ── 章导页 ───────────────────────────────────────────────────────────
// 作者要求章导页为深色满版底色：用本册专色铺满整页，文字反白。
// number：汉字章号；digit：书口与大号章号用的阿拉伯数字；sections：(("1.1", [节名]), …)。
#let chapter-opener(number: "一", digit: "1", title: [], sections: (), first: false) = {
page(
  fill: accent, header: none, footer: none,
  background: thumb-tab(chapter: digit, inverted: true),
)[
  #if first { counter(page).update(1) }
  #metadata((digit: digit, header: [第#number#[章]　#title])) <running-chapter>
  #set par(first-line-indent: 0pt, justify: false)
  #set text(fill: white)
  #let soft = color.mix((white, 62%), (accent, 38%), space: rgb)
  #let faint = color.mix((white, 28%), (accent, 72%), space: rgb)
  // 上部：大号章号、章次、章名。不用分隔线，靠字号与留白分层。
  #v(16mm)
  #block(width: 100%, spacing: 0pt)[
    #text(font: roman, size: 120pt, weight: 700, fill: faint, top-edge: "cap-height", bottom-edge: "baseline")[#if digit.len() < 2 [0]#digit]
    #v(12mm)
    #text(font: hei, size: 26pt, weight: 700, tracking: 8pt)[第#number;章]
    #v(7mm)
    // 章名尽量排成一行：超过版心宽时等比缩小。
    #context {
      let mk(sz) = text(font: title-song, size: sz, weight: title-weight,
        heading(level: 1, numbering: none, outlined: true, bookmarked: true, title))
      let w = measure(mk(36pt)).width
      mk(if w > text-width { 36pt * calc.max(text-width / w * 0.985, 0.7) } else { 36pt })
    }
  ]
  // 下部：本章各节，节号与节名两栏，行间以留白分开。
  #place(bottom + left, dy: -18mm, block(width: 100%)[
    #set text(size: 14pt)
    #grid(columns: (20mm, 1fr), row-gutter: 9mm,
      ..sections.map(((n, t)) => (text(font: roman, weight: 700, fill: soft, n), t)).flatten(),
    )
  ])
]
}

// ── 节标题 ───────────────────────────────────────────────────────────
// “§” 在 STIX/正文字体里整体偏下（下沿比数字低），统一上提 0.095 em，使其与后面的数字、节名视觉中线一致。
// 用于节标题、页眉、目录三处。
#let sec-num-fix(t) = {
  let t = str(t)
  if t.starts-with("§") { text(baseline: -0.095em)[§] + t.replace("§", "") } else { t }
}
// 整行保持华文中宋 24 pt 同一深黑色、居中；下方加一枚专色装饰线。
#let section-title(number: "§ 1.1", body) = block(width: 100%, above: 4mm, below: 9mm, sticky: true)[
  #metadata((header: [#sec-num-fix(number)　#plain(body).replace(" ", "　")])) <running-section>
  #set par(first-line-indent: 0pt, justify: false)
  #align(center)[
    #bookmark(2, [#number #plain(body)])
    #[
      // 节名尽量排成一行：超过版心宽时等比缩小字号（最小 17 pt），仍放不下才换行。
      #context {
        let make(sz) = text(font: title-song, size: sz, weight: title-weight, fill: ink)[#sec-num-fix(number)#h(0.5em)#body]
        let w = measure(make(type-size.section)).width
        let sz = if w > text-width { calc.max(type-size.section * (text-width / w) * 0.985, 17pt) } else { type-size.section }
        make(sz)
      }
    ]
    #v(3mm)
    #box(width: 16mm, height: 0.9pt, baseline: -2.6pt, fill: accent)#h(4pt)#box(baseline: 0.6pt, diamond-icon(size: 6.5pt))#h(4pt)#box(width: 16mm, height: 0.9pt, baseline: -2.6pt, fill: accent)
  ]
]

// ── 主栏目：专色竖条 + 专色序号 + 黑色标题 + 向右延伸的细线 ──────────
#let major(body) = {
  let s = trim-colon(plain(body))
  let parts = s.split("、")
  let (num, title) = if parts.len() > 1 { (parts.first() + "、", parts.slice(1).join("、")) } else { (none, s) }
  // 附录标题“附录一　物理量与单位规范”：序号专色，其后标题黑色。
  let ap = s.match(regex("^(附录[一二三四五六七八九十]+)[　 ]+(.*)$"))
  if ap != none { (num, title) = (ap.captures.at(0) + "　", ap.captures.at(1)) }
  block(width: 100%, above: heading-space.major.before, below: heading-space.major.after, sticky: true)[
    #set par(first-line-indent: 0pt, justify: false)
    #bookmark(3, (if num != none { num } else { "" }) + title)
    #[
      #grid(columns: (auto, auto, 1fr), column-gutter: 7pt, align: horizon,
        box(width: 4.5pt, height: 17pt, fill: accent, radius: 1pt),
        text(font: hei, size: type-size.major, weight: 700)[#if num != none { text(fill: accent, num) }#text(fill: black, title)],
        line(length: 100%, stroke: 0.6pt + tint-mid),
      )
    ]
  ]
}

// ── 次级标题：专色数字 + 黑色标题 ────────────────────────────────────
#let minor(body) = {
  let s = trim-colon(plain(body))
  let m = s.match(regex("^(\\d+(?:\\.\\d+)*)\\s*(.*)$"))
  minor-frame[
    #bookmark(4, if m != none { m.captures.at(0) + " " + m.captures.at(1) } else { s })
    #[
      #set text(font: hei, size: type-size.minor, weight: 700)
      #if m != none [
        #text(fill: accent, m.captures.at(0))#h(0.6em)#text(fill: black, m.captures.at(1))
      ] else [#text(fill: black, s)]
    ]
  ]
}

// ── 正文提示：左侧专色短竖条 ─────────────────────────────────────────
// 竖条已起标记作用，原稿“（1）”“（2）”之类的前缀不再显示。
#let minor-label(body) = block(width: 100%, above: heading-space.label.before, below: heading-space.label.after, sticky: true)[
  #set text(font: hei, size: type-size.body, weight: 700, fill: black)
  #set par(first-line-indent: 0pt, justify: false)
  #let s = trim-colon(plain(body)).replace(regex("^[（(]\\d+[）)]\\s*"), "")
  #box(width: 1em, inline-mark(mid.hei, box(width: 3pt, height: 8.4pt, fill: accent, radius: 1pt)))#s
]

// ── 探究任务：菱形图标 + 专色任务号；保留“探究任务 1：名称”的写法 ──────
#let task(number, body) = block(width: 100%, above: heading-space.label.before,
  below: heading-space.label.after, sticky: true)[
  #set text(font: hei, size: type-size.body, weight: 700, fill: black)
  #set par(first-line-indent: 0pt, justify: false)
  #box(width: 1em, inline-mark(mid.hei, diamond-icon(size: 7pt)))#text(fill: accent)[#if number == none [探究任务：] else [探究任务 #number：]]#body
]

// ── 标签 + 正文的悬挂段落：标签与正文同一行、同一基线，换行与正文首字对齐 ──
#let label-width = 5em
#let hanging-item(label, body, width: label-width, font: song) = main-copy(font: font, indent: 0pt, hanging: width)[
  #box(width: width, label)#body
]

// 重点 / 难点：实心与描边两种标签区分。
#let keypoint(kind, code, body) = block(width: 100%, above: 0pt, sticky: true,
  below: leading-for(type-size.body, line-height.body))[
  #hanging-item([#chip(kind, filled: kind == "重点")#h(4pt)#hei-inline(code)], body)
]

// 重难点与突破策略之间的分隔：占一整行的浅色虚线，前后正文仍在 20 pt 行距网格上。
#let strategy-separator() = block(width: 100%, above: 0pt, below: 0pt, height: line-height.body, sticky: true,
  align(horizon, line(length: 100%, stroke: (paint: tint-mid, thickness: 0.6pt, dash: (2pt, 2pt)))))

// ── 课标内容要求：首行写“模块　主题　主题名”，其下每条课标条目一行，条目号专色、悬挂缩进 ──
#let biaozhun(module, theme, name, items) = {
  block(width: 100%, above: 0pt, sticky: true, below: leading-for(type-size.body, line-height.body))[
    #set par(first-line-indent: 0pt, justify: false)
    #text(font: hei, size: type-size.body, weight: 700, fill: accent-dark)[#module　主题 #theme　#name]
  ]
  for (code, body) in items {
    block(width: 100%, above: 0pt, below: leading-for(type-size.body, line-height.body), breakable: false)[
      #hanging-item(chip(code, filled: "tint"), body, width: 4em)
    ]
  }
}

// 突破策略：与重难点同一形式——浅底“策略”标签 + 专色序号；各条之间与正文同为 20 pt 行距。
#let strategy(number, body) = {
  if number == 1 { strategy-separator() }
  block(width: 100%, above: 0pt, below: leading-for(type-size.body, line-height.body), breakable: false)[
    #hanging-item([#chip("策略", filled: "tint")#h(4pt)#hei-inline(str(number))], body)
  ]
}

// ── 教学环节：浅底色条，左侧专色环节标签，右侧时钟图标与用时 ──────────
#let stage(label: [], time: [], body) = block(width: 100%,
  above: 18pt, below: 9pt, sticky: true, fill: tint, radius: 3pt, clip: true)[
  #set par(first-line-indent: 0pt, justify: false)
  #bookmark(4, plain(label) + " " + plain(body) + "  " + plain(time))
  #[
    #grid(columns: (auto, 1fr, auto), align: horizon,
      block(fill: accent, inset: (x: 9pt, y: 6pt),
        move(dy: -1pt, text(font: hei, size: type-size.minor, weight: 700, fill: white, label))),
      pad(left: 9pt, move(dy: -1pt, text(font: hei, size: type-size.minor, weight: 700, fill: accent-dark, body))),
      pad(right: 9pt)[
        #set text(font: song, size: type-size.auxiliary, fill: accent-dark)
        #inline-mark(mid.roman, clock-icon(size: 8pt))#h(4pt)#time
      ],
    )
  ]
]

// ── 对标重难点：与“设计意图”同一样式——描边标签 + 正文字号的专色编号 ──────
#let tag-line(body) = {
  set text(font: hei, size: type-size.body, weight: 700, fill: accent-dark)
  set par(first-line-indent: 0pt, justify: false,
    leading: leading-for(type-size.body, line-height.body))
  show strong: it => snap(chip(trim-colon(plain(it.body)), filled: false, line: "hei"), pad: 4pt)
  [#body]
}

#let note(body) = block(width: 100%, above: leading-for(type-size.body, line-height.body), below: 6pt)[
  #tag-line(body)
]

// ── 核心问题链：左侧专色竖线的浅底框，问题前加 Q1、Q2 标号 ─────────────
// 标号与问题同在一行，用悬挂缩进对齐，保证与仿宋问题同一基线。
#let question(title: none, body) = {
  let items = ()
  let cur = ()
  for c in (if body.has("children") { body.children } else { (body,) }) {
    if c.func() == parbreak {
      items.push(cur)
      cur = ()
    } else if not (cur.len() == 0 and c == [ ]) {
      cur.push(c)
    }
  }
  if cur.len() > 0 { items.push(cur) }
  // 标号之间用一串专色圆点相连，表示“链”；圆点从本标号中心画到下一标号中心，两端被白底标号盖住。
  let chain = (paint: accent, thickness: 1.6pt, cap: "round", dash: (0pt, 3.2pt))
  let badge(i, down) = inline-mark(mid.fang, box({
    if down != none { place(top + center, dy: 4pt, line(angle: 90deg, length: down, stroke: chain)) }
    box(fill: white, stroke: 0.6pt + accent, inset: (x: 2.5pt), outset: (y: 2pt), radius: 6pt,
      move(dy: -1pt, text(font: roman, size: 8pt, weight: 700, fill: accent, baseline: -0.04em, "Q" + str(i))))
  }))
  block(width: 100%, above: heading-space.label.before, below: 6pt, breakable: false,
    fill: tint, stroke: (left: 2pt + accent), radius: (right: 3pt),
    inset: (left: type-size.body, right: type-size.body, top: 8pt, bottom: 9pt))[
    #set par(first-line-indent: 0pt, justify: false)
    #if title != none {
      block(below: leading-for(type-size.body, line-height.body), text(font: hei, size: type-size.body, weight: 700, fill: accent-dark)[
        #inline-mark(mid.hei, ask-icon(size: 12pt), width: 12pt)#h(5pt)#trim-colon(plain(title))])
    }
    #context {
      // 每个问题占几行：按问题栏宽度实测，用来算圆点链的长度。
      let w = text-width - 4 * type-size.body
      let lines = items.map(it => {
        let h = measure(block(width: w, main-copy(font: fang, indent: 0pt, it.join()))).height
        calc.max(1, calc.round((h - type-size.body) / line-height.body) + 1)
      })
      main-copy(font: fang, indent: 0pt, hanging: 2em,
        items.enumerate().map(((i, it)) => {
          let down = if i < items.len() - 1 { lines.at(i) * line-height.body } else { none }
          [#box(width: 2em, badge(i + 1, down))#it.join()]
        }).join(parbreak()))
    }
  ]
}

// ── 设计意图：描边标签 + 仿宋正文 ────────────────────────────────────
#let intent(body) = block(width: 100%, above: leading-for(type-size.body, line-height.body), below: 6pt)[
  #show strong: it => snap(chip(trim-colon(plain(it.body)), filled: false, line: "fang"), pad: 4pt)
  #main-copy(font: fang, indent: 0pt)[#body]
]

// ── 例题：专色题号，解答整体缩进到题干起点 ───────────────────────────
// 原稿题号“1.”显示为“例 1”；题与题之间隔一行半。
#let exercise(number: [], body) = block(width: 100%, above: 30pt - 0.88 * 10.5pt,
  below: leading-for(type-size.body, line-height.body), sticky: true)[
  #let n = plain(number).trim().trim(".", at: end).trim("．", at: end)
  #hanging-item(hei-inline(fill: accent)[例#h(0.25em)#n], body, width: 3em)
]

#let answer(body) = block(width: 100%, above: 0pt, below: leading-for(type-size.body, line-height.body))[
  #pad(left: 3em)[#main-copy(font: fang, indent: 0pt)[#body]]
]

// 选择题的选项：与题干同为宋体（解答才用仿宋），左缩进与题干正文对齐，每项一行占一个 20 pt 行距。
#let option(body) = block(width: 100%, above: 0pt, sticky: true, below: leading-for(type-size.body, line-height.body))[
  // 选项字母与句点用西文字体，避免句点落到中文字体里与字母间出现空隙。
  #show regex("^[A-D][.．]"): it => text(font: roman, it)
  #pad(left: 3em)[#main-copy(font: song, indent: 0pt, justify: false)[#body]]
]

// 附录“书写规则”等整句条目：顶格、不缩进，每条一段，段距与选项相同（占一个 20 pt 行距）。
#let rule-item(body) = block(width: 100%, above: 0pt, sticky: true, below: leading-for(type-size.body, line-height.body))[
  #main-copy(font: song, indent: 0pt, justify: false)[#body]
]

// 独行公式：占整数个行距（20 pt 的整数倍），公式上下居中，前后正文仍落在 20 pt 网格上。
// 常数 30.76 pt = 两行正文基线差之和中公式块之外的部分（实测，上下各一个段间距 10.76 pt）；公式允许比槽高 4 pt（伸进留白）。
#let display-formula(body) = context {
  let body = { show math.equation.where(block: false): it => { set text(top-edge: "bounds", bottom-edge: "bounds"); it }; body }
  // 按版心宽度量高：过长的公式会折成多行，不能按一行估高，否则会压到上面的文字
  let h = measure(block(width: text-width, align(center, body))).height
  let n = calc.max(2, calc.ceil((h + 26.7pt) / 20pt - 0.001))
  block(width: 100%, above: leading-for(type-size.body, line-height.body), below: leading-for(type-size.body, line-height.body), height: n * 20pt - 30.76pt)[
    #set par(first-line-indent: 0pt, justify: false)
    #align(center + horizon, body)
  ]
}

// ── 插图：图号用专色深调粗黑体，与宋体图注同一高度 ────────────────────
#let book-figure(path, width: 120mm, after-note: none, caption) = block(width: 100%,
  above: 12pt, below: 12pt, breakable: false,
)[
  #set par(first-line-indent: 0pt, justify: false)
  #align(center)[#image(path, width: width)]
  #v(5pt)
  #align(center)[
    #show regex("^图\\s*\\d+"): it => hei-inline(it)
    #auxiliary-copy[#caption]
  ]
  #if after-note != none {
    v(8pt)
    tag-line(after-note)
  }
]

// ── 表格：表头浅底色、全部居中；顶底粗黑线；跨页每段都有收口线 ─────────
// caption：表题（如“表 1 …”），排在表上方居中；header-rows：表头行数（默认 1，两层表头用 2）。
#let book-table(columns: (), kind: "default", keep: false, caption: none, header-rows: 1, body-align: auto, ..cells) = block(width: 100%, above: 8pt, below: 12pt, breakable: not keep)[
  #if caption != none {
    block(width: 100%, above: 0pt, below: 6pt, sticky: true)[
      #set par(first-line-indent: 0pt, justify: false)
      #align(center)[
        #show regex("^表\\s*\\d+"): it => hei-inline(it)
        #auxiliary-copy[#caption]
      ]
    ]
  }
  #let size = if kind == "questions" { type-size.body } else { type-size.table }
  #let height = if kind == "questions" { line-height.body } else { line-height.table }
  #set text(font: if kind == "questions" { fang } else { song }, size: size, weight: 400)
  #set par(first-line-indent: 0pt, leading: leading-for(size, height), spacing: leading-for(size, height), justify: false)
  #set table.cell(breakable: false)
  #show table.cell.where(y: 0): set text(font: hei, size: type-size.table, weight: 700, fill: accent-dark)
  #show table.cell.where(y: 1): it => if header-rows > 1 { set text(font: hei, size: type-size.table, weight: 700, fill: accent-dark); it } else { it }
  #table(
    // 列宽按原稿设定的毫米数等比缩放到版心宽（各列之和不必正好等于版心）。
    columns: columns.map(c => if type(c) == length { (c / 1mm) * 1fr } else { c }),
    fill: (x, y) => if y < header-rows { tint } else { none },
    align: (x, y) => if y < header-rows { center + horizon }
      else if type(body-align) == array { body-align.at(x) }
      else if body-align != auto { body-align }
      else if x == 0 and kind != "resources" { center + top } else { left + top },
    inset: (left: 5pt, right: 5pt, top: 7pt, bottom: 7pt),
    stroke: (x, y) => (
      top: if y == 0 { 0.8pt + black } else { none },
      bottom: if y == header-rows - 1 { 0.4pt + luma(40%) } else if y < header-rows { 0.25pt + luma(80%) } else { 0.25pt + luma(80%) },
      left: none, right: none,
    ),
    ..cells,
    table.footer(repeat: true,
      table.cell(colspan: columns.len(), inset: 0pt, stroke: none, []),
      table.hline(stroke: 0.8pt + black),
    ),
  )
]

// 素材：第一行编号与类别（同用黑体，数字与汉字同一高度），第二行素材名称加粗。
#let resource-name(code, category, name) = [
  #text(font: hei, size: type-size.table, weight: 700, fill: accent, code)#h(0.5em)#text(font: hei, size: type-size.table, weight: 700, fill: accent-dark, category)
  #linebreak()
  #text(font: song, size: type-size.table, weight: 700, fill: ink, name)
]

#let resource-use(stage, targets) = [
  #stage
  #linebreak()
  #text(font: song, size: type-size.table, fill: accent-dark, targets)
]

// ── 前置页：封面（黑白）、空白页、前言、目录 ──────────────────────────────────
// 前置页都不排页码、不排页眉与书口标签；封面为右页，空一页，前言从右页起，目录从右页起并以两面为宜，
// 目录后正文章导页接在右页，页码从正文第一页重新记 1（章导页见 chapter-opener 的 first 参数）。
#let front-page(body) = page(header: none, footer: none, background: none)[
  #set par(first-line-indent: 0pt, justify: false)
  #body
]
#let front-title(t) = align(center, block(above: 8mm, below: 8mm,
  text(font: title-song, size: 22pt, weight: title-weight, tracking: 12pt, fill: black)[#t]))

// preface：段落内容的数组（可以没有）；imprint：第 2 页的版权说明
#let front-matter(info, preface, imprint) = {
  // 第 1 页：黑白封面页
  front-page[
    #set text(fill: black)
    #v(62mm)
    #align(center)[
      #text(font: title-song, size: 44pt, weight: title-weight, tracking: 10pt)[#info.series]
      #v(13mm)
      #text(font: title-song, size: 24pt, tracking: 6pt)[#info.edition · #info.volume]
    ]
    // 署名：落在页高约 2/3 处，与书名组之间留出一个完整的空白带
    #place(top + center, dy: 167mm)[
      #set text(font: song, size: 15pt, fill: black)
      #grid(columns: (auto, auto), column-gutter: 1.4em, row-gutter: 1.2em, align: (right, left),
        [编著], [#info.author], [排版], [#info.typesetter])
    ]
  ]
  // 第 2 页：版权说明，排在页底
  front-page[
    #place(bottom + left, block(width: 100%, { set text(size: 9pt); set par(leading: 8pt, spacing: 12pt); imprint }))
  ]
  // 前言
  if preface.len() > 0 {
    front-page[
      #front-title[前　言]
      #main-copy(font: song, hanging: 0pt)[
        #for p in preface [#p#parbreak()]
      ]
      #v(8mm)
      #align(right)[
        #text(size: type-size.body)[#info.author]#linebreak()
        #text(size: type-size.body)[#info.date　于#info.place]
      ]
    ]
  }
  // 目录：从右页起
  front-page[
    #front-title[目　录]
    #context {
      let items = query(selector(<running-chapter>).or(<running-section>))
      let pg(loc, col: luma(25%), wt: 400, size: type-size.body) = text(font: roman, size: size, weight: wt, fill: col, numbering("1", ..counter(page).at(loc)))
      let groups = ()
      for it in items {
        let v = it.value
        let is-ch = v.at("digit", default: none) != none
        if is-ch { groups.push((ch: v, loc: it.location(), secs: ())) }
        else if groups.len() > 0 and v.header != [附　录] { groups.last().secs.push((v: v, loc: it.location())) }
      }
      let leader = box(width: 1fr, inset: (left: 5pt, right: 2.5pt), repeat(text(fill: tint-mid)[．], gap: 1.6pt))
      // 每行占一个 20 pt 行距；同一行内的文字落在同一条基线上（边界取定值，不随字号变化）
      let row(body) = block(width: 100%, height: 20pt, breakable: false, above: 0pt, below: 0pt, inset: (top: 5.5pt),
        { set text(top-edge: 9.24pt, bottom-edge: 0pt); body })
      // 章名与各节名对齐到同一条竖线：章标签宽取全册最宽者；节号靠右留 8 pt 空隙，缩进随之而定
      let split-hd(g) = {
        let hd = plain(g.ch.header)
        if hd.starts-with("第") { let ps = hd.split("　"); (ps.first(), ps.slice(1).join("　")) } else { (none, hd) }
      }
      let ch-label(lab) = text(font: hei, size: 12pt, weight: 700, fill: accent-dark, lab)
            let sec-num(t) = text(font: hei, size: type-size.body, weight: 700, fill: accent-dark)[#t.replace(" ", "")]  // 目录里 § 与数字之间不留空格
      let labw = calc.max(0pt, ..groups.map(g => { let (lab, _) = split-hd(g); if lab == none { 0pt } else { measure(ch-label(lab)).width } }))
      let name-x = labw + 8.4pt
      let secw = calc.max(0pt, ..groups.map(g => calc.max(0pt, ..g.secs.map(s => measure(sec-num("§" + plain(s.v.header).split("　").first().replace("§", ""))).width))))
      let sec-ind = calc.max(8pt, name-x - secw - 8pt)
      for (gi, g) in groups.enumerate() {
        block(breakable: false, above: 0pt, below: 0pt, width: 100%)[
          #set par(first-line-indent: 0pt, justify: false, leading: 0pt, spacing: 0pt)
          #{
            let (lab, name) = split-hd(g)
            row(
              (if lab != none { box(width: name-x, ch-label(lab)) } else { none })
              + text(font: title-song, size: 12pt, weight: title-weight, fill: black, name)
              + leader + pg(g.loc, col: accent-dark, wt: 700, size: 12pt))
          }
          #for s in g.secs {
            let ps = plain(s.v.header).split("　")
            row(h(sec-ind)
              + box(width: name-x - sec-ind, sec-num(if ps.first().contains("§") { ps.first() } else { "§" + ps.first() }))
              + text(font: song, size: type-size.body, fill: black, ps.slice(1).join("　"))
              + leader + pg(s.loc))
          }
          #if gi < groups.len() - 1 { v(20pt) }
        ]
      }
    }
  ]
}
