# 绘图源码：必修二 §8.2 图2（重绘竖直落体示意，区分 A、B、高度及高度差）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

from drawing import INK, RULE

def gravitational_drop(fig, _):
    h = fig.h
    x, a, b, g = 164, h * .15, h * .615, h * .95
    fig.rect(10, g, 580, h - g - 5, fig.tint, "none")
    fig.line(10, g, 590, g, INK, 3)
    for yy, mark in [(a, "A"), (b, "B")]:
        fig.line(34, yy, 561, yy, RULE, 2.1, "9 7")
        fig.label(x - 53, yy - 23, mark, 36, role="italic")
    fig.line(x, a, x, g, RULE, 2.1, "9 7")
    fig.circle(x, a, 26, fig.tint, fig.accent, 3.5)
    fig.circle(x, a, 5, fig.accent, "none")
    fig.path(f"M{x-24} {b} a24 24 0 1 1 48 0 a24 24 0 1 1 -48 0",
             stroke=RULE, width=2.1, dash="9 7")
    fig.arrow(x, a + 10, x, a + 147, fig.accent, 3, 17)
    fig.label(x + 26, a + 112, "mg", 34, fig.dark, "left", "italic")
    for xx, y1, y2, label in [(370, a, b, "Δh"), (370, b, g, "h_2"), (520, a, g, "h_1")]:
        mid = (y1 + y2) / 2
        fig.arrow(xx, mid, xx, y1, INK, 2.2, 13)
        fig.arrow(xx, mid, xx, y2, INK, 2.2, 13)
        fig.label(xx + 15, mid + 10, label, 35, align="left", role="italic")
    fig.label(295, 45, "Δh = h_1 − h_2", 36, fig.dark, role="italic")
