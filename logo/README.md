# Parmanna 标识

外圈笔刷环和紫色 `#8B0FA3` 沿用 Ciryanna 系列（Ciryanna、Composer、Veyra），中间是向右上扬起的书页。字标用 Palatino，已转成轮廓。

| 文件 | 用处 |
| --- | --- |
| `logo-icon.svg` / `logo-icon-white.svg` | 图标：浅底用紫色，深底用白色 |
| `logo-horizontal.svg` / `logo-horizontal-white.svg` | 图标加字标的横版 |
| `logo-icon-512.png`、`logo-horizontal.png` | 位图版 |
| `favicon/` | 网页图标（ico、16–512 px；180 px 为白底） |

网站和 PDF 里的图标都跟着分册色走（分册色见 `book.yml`）：网站不在任何一册里时用系列紫，构建时按分册生成 `assets/logo-<编号>.svg`；PDF 构建时生成 `build/logo/` 里的带色 SVG。

名称与标识保留权利，不在本仓库的开源许可内，见根目录 `NOTICE.md`。
