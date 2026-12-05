# 绘图源码：选必三 §5.2 图1（重画半衰期曲线及每次减半的投影标记，重新排版指数关系）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

from drawing import INK, RED, RULE
from math_labels import formula

def half_life(fig, _):
    h = fig.h
    l, b, r, t = 81, h - 45, 560, 46
    axes(fig, l, b, r, 34, "t", "")
    fig.label(8, 18, "未衰变核数 N", 17, fig.dark, "left", "heading")
    formula(fig, 300, h * .18, 'N = N_0 (frac(1, 2))^(t "/" T)', 9.4, color=fig.dark)
    step, level = 132, b - t
    for i in range(4):
        frac = 2 ** (-i)
        x, y = l + i * step, b - level * frac
        if i:
            fig.path(f"M{l} {y}H{x}V{b}", stroke=RULE, width=1, dash="4 4")
            fig.label(x, b + 20, f"{i}T", 17, role="italic")
        fig.label(l - 8, y + 5, "N_0" + (f"/{2**i}" if i else ""), 17, align="right", role="italic")
    fig.polyline([(l + dx, b - level * 2 ** (-dx / step)) for dx in range(445)], fig.accent, 2.7)
    for i in range(1, 4):
        fig.circle(l + i * step, b - level / 2**i, 3.6, RED, "#ffffff", .8)
    fig.label(300, h - 7, "每经过一个半衰期，剩余核数减半", 17, fig.dark)


def axes(fig, left, bottom, right, top, x_label, y_label, x_units="left"):
    fig.arrow(left, bottom, right, bottom, INK, head=7)
    fig.arrow(left, bottom, left, top, INK, head=7)
    fig.label(right + (7 if x_units == "left" else -2), bottom + (5 if x_units == "left" else 21),
              x_label, 21, align=x_units, role="italic")
    fig.label(left + 6, top - 5, y_label, 21, align="left", role="italic")
