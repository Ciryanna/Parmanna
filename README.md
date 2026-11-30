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
| `site/` | 网站样式与脚本；`site/vendor/elwina/` 是 Elwina 设计规范的 tokens 与组件样式 |
| `scripts/` | 读内容、排 PDF、生成网站、检查格式的脚本 |
| `tools/migrate/` | 从第一版 Typst 书稿迁移过来用的一次性脚本，留档，不要再运行 |
| `.github/workflows/` | 自动检查（PR）与自动出版（main） |

## 全流程在 GitHub 上

| 步骤 | 在哪里 | 发生什么 |
| --- | --- | --- |
| 提建议、推荐素材 | Issues | “推荐素材”表单，不用会 Git |
| 改内容 | 网页编辑或 fork，提 Pull Request | 自动检查格式、公式、图片路径，试排改到的节 |
| 合并 | Pull Request | 合并到 `main` |
| 出版 | Actions → Pages | 约两分钟后网站和 PDF 更新 |
| 定版 | 打 `v*` 标签 | 六册 PDF 附到 Releases，作为可引用的版本 |

网站地址：<https://ciryanna.github.io/Parmanna/>

fork 出去的仓库默认没开 Pages，流程照样跑，成品在 Actions 运行页面下载；要上线就在 Settings → Pages 把来源设为 GitHub Actions，再加仓库变量 `PAGES_ENABLED=true`。

## 本地运行

需要 Node.js 24 和 Typst 0.15.1。

```bash
npm install
npm run fonts        # 下载排版用字体到 .fonts/（思源宋体/黑体、霞鹜文楷、STIX Two，均为开源字体）
npm run check        # 检查内容格式
npm run build        # 排 PDF（约 1 分钟）+ 生成网站，输出在 dist/
npm run serve        # 预览：http://localhost:4321/Parmanna/
```

只排一册或一节：`node scripts/build-typst.mjs b1`、`node scripts/build-typst.mjs b1-2-4`。

## 数字版的排版

版式交给社区包，不再手调：

- [ctyp](https://typst.app/universe/package/ctyp)：中文字体分工（宋体正文、黑体标题与粗体、楷体用于提示与解答）、西文覆盖、首行缩进、引号
- [pointless-size](https://typst.app/universe/package/pointless-size)：中文字号（五号、小四……）
- [mitex](https://typst.app/universe/package/mitex)：内容里的公式统一写 LaTeX，GitHub、网页（KaTeX）、PDF 三处都能渲染
- [hydra](https://typst.app/universe/package/hydra)：页眉显示当前所在的节

字体全部开源可商用；第一版用的系统仿宋改成了霞鹜文楷，正好绕开仿宋的授权问题。

## 网站设计

按 Elwina 设计规范的“屏幕”一类：亮紫管主操作、青管提示，靠 1px 边线分层，页面上下各一条墨紫边；分册色用规范里的“沉稳系列”，与第一版封面一致；有“紫夜”深色主题；手机宽度可用。

## 许可

- 文字内容：[CC BY-NC-SA 4.0](content/LICENSE.md)（署名、非商业性使用、相同方式共享）
- 代码与版式：[MIT](LICENSE)
- 部分图片来源尚未核实，**不在授权范围内**，见[图片来源待核](图片来源待核.md)与 [NOTICE.md](NOTICE.md)
