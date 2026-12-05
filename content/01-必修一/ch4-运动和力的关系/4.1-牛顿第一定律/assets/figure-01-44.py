# 绘图源码：必修一 §4.1 图5（把对接斜面和放平一侧的情况分别重画，明确释放点和等高线）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

from drawing import INK, RULE

def galileo_track(fig, _):
    fig.path("M44 45L111 153Q136 194 166 153L265 45", stroke=INK, width=2.9)
    fig.line(28, 76, 268, 76, RULE, 1.35, "4 4")
    fig.circle(74, 76, 10, fig.tint, fig.accent, 1.7)
    fig.path("M215 76a10 10 0 1 0 20 0a10 10 0 1 0 -20 0", stroke=fig.accent, width=1.65, dash="4 3")
    fig.path("M326 46L404 152Q411 162 422 162H593", stroke=INK, width=2.9)
    fig.circle(475, 152, 10, fig.tint, fig.accent, 1.7)
    fig.arrow(494, 152, 579, 152, fig.accent, 1.9, 9)
    fig.label(5, 18, "（a）释放点", 17, fig.dark, "left", "heading")
    fig.label(211, 64, "等高处", 16, INK)
    fig.label(310, 18, "（b）倾角减到 0，变为水平面", 17, fig.dark, "left", "heading")
    fig.label(334, 39, "无摩擦时永远匀速运动", 16, INK, "left")
