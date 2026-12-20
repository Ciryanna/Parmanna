<img src="logo/logo-horizontal.svg" alt="Parmanna" width="320">

# 高中物理教学举要 · 开放资源版

人教版高中物理六册、111 节的教学设计与素材。第一版是刘霄骁编著的印刷书；这个仓库把全书拆成**栏目**和**资源块**，用固定的 Markdown 写法存放，大家一起改，改完自动出版两种成品：

| 成品 | 是什么 | 在哪 |
| --- | --- | --- |
| 网站 | 按册、节、栏目浏览；全文搜索；素材库按类型筛选；勾选资源块放进资源篮，导出 Markdown、打印成 PDF、打包下载 | GitHub Pages |
| 数字版 PDF | Typst 自动排版，屏幕阅读用：单面、无出血、目录与链接可点；六册整本 + 每节一份 | 网站“下载”页；打标签时附在 Releases |

等内容改得差不多，再据此出印刷第二版。

## 内容怎么组织

```text
content/<册>/<章>/<节>/<栏目>.md    一个栏目一个文件，文件里每个 ## 标题是一个资源块
```

每节 11 个栏目：课标要求、教材分析、学情分析、教学目标、重点难点、教学流程、核心问题链、实验与科普素材、情境素材、例题与练习、物理学史与拓展。栏目表在 `schema/columns.yml`，具体写法见 [CONTRIBUTING.md](CONTRIBUTING.md)。

现在的规模：6 册 · 111 节 · 3678 个资源块 · 862 条素材（其中 845 条还只是 B 站检索链接，最需要补的就是直达链接）。

## 目录

| 路径 | 内容 |
| --- | --- |
| `content/` | 全部内容（主稿） |
| `schema/columns.yml` | 栏目表与信息行的键 |
| `book.yml` | 书名、署名、版本、六册专色、网址 |
| `typst/digital.typ` | 数字版版式 |
| `site/` | 网站样式与脚本；`site/vendor/elwina/` 提供按钮、输入框等控件的基础样式 |
| `scripts/` | 读内容、排 PDF、生成网站、检查格式的脚本 |
| `tools/migrate/` | 从第一版 Typst 书稿迁移过来用的一次性脚本，留档，不要再运行 |
| `.github/workflows/` | 自动检查（PR）与自动出版（main） |

## 全流程在 GitHub 上

| 步骤 | 在哪里 | 发生什么 |
| --- | --- | --- |
| 纠错、增补、提建议 | 站内批注 / Issues | 网站内直接批注纠错或提增补建议（无需会 Git），也可填“内容纠错 / 内容增补”表单；可在[勘误看板](https://wljxjy.cn/feedback/)查看进展 |
| 改内容 | 网页编辑或 fork，提 Pull Request | 自动检查格式、公式、图片路径，试排改到的节 |
| 合并 | Pull Request | 合并到 `main` |
| 出版 | Actions → Pages | 约两分钟后网站和 PDF 更新 |
| 定版 | 打 `v*` 标签 | 六册 PDF 附到 Releases，作为可引用的版本 |

网站地址：<https://wljxjy.cn/>（GitHub Pages 镜像：<https://ciryanna.github.io/Parmanna/>）

fork 出去的仓库默认没开 Pages，流程照样跑，成品在 Actions 运行页面下载；要上线就在 Settings → Pages 把来源设为 GitHub Actions，再加仓库变量 `PAGES_ENABLED=true`。

## 本地运行

需要 Node.js 24 和 Typst 0.15.1。

```bash
npm install
npm run fonts        # 下载排版用字体到 .fonts/（思源宋体/黑体、朱雀仿宋、STIX Two，均为开源字体）
npm run check        # 检查内容格式
npm run build        # 排 PDF（约 1 分钟）+ 生成网站，输出在 dist/
npm run serve        # 预览：http://localhost:4321/
```

只排一册或一节：`node scripts/build-typst.mjs b1`、`node scripts/build-typst.mjs b1-2-4`。

## 版式

PDF 和网站都照第一版印刷书的样子：专色竖条标题、环节条、问题链框、重难点标签、三线加底表头的表格；思源宋体正文、思源黑体标题、朱雀仿宋排提问与解答。六册专色在 `book.yml`。

- **PDF**：`typst/book.typ` 由第一版的版式文件移植，组件、字号、20 pt 行距网格都没变；改成单面（页眉左章右节、页码和书口章标固定在右侧、没有空白页和出血）。公式用 [mitex](https://typst.app/universe/package/mitex)，内容里写 LaTeX。
- **字排**：数字版用 Typst 自带的排法（标点挤压、中西文间距、避头尾），再补几处小修正（间隔号不放行首、减号字体、西文数字上移 0.4 pt、短公式不断行、公式紧邻汉字时补间距、公式后的标点不掉行首），见 `native-typography`。第一版那套手工规则（全身标点、西文数字取整到整字，为严格字格对齐）原样留在 `print-typography`，印刷第二版编译时加环境变量 `TYPOGRAPHY=print`。
- **网站**：节页按书的顺序和组件排，每个资源块可单独勾选，教学流程、学情分析、重点难点里的大块还能拆到小块（一个探究任务、一条迷思、一条重难点）单独选；网页字体和 PDF 是同一套，构建时只裁出用到的字（约 2.7 MB，随站点分发）。样式在 `site/assets/site.css`。

改版式时注意：`book.typ` 里 20 pt 网格相关的常数是第一版实测标定的，不要随手改。

## 许可

- 文字内容：[CC BY-NC-SA 4.0](content/LICENSE.md)（署名、非商业性使用、相同方式共享）
- 代码与版式：[MIT](LICENSE)
- 部分图片来源尚未核实，**不在授权范围内**，见[图片来源待核](content/图片来源待核.md)与 [NOTICE.md](NOTICE.md)
