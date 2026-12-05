# 绘图源码：选必一 §3.2 图2（用并列坐标图表现波形和振动图，分别标出波长与周期）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

import math
from drawing import INK, RULE

def contrast_wave(fig, _):
    h = fig.h
    for i, (title, detail, axis, period) in enumerate([
        ("甲　波形图", "某一时刻，横轴为位置", "x", "λ"),
        ("乙　振动图", "某一质点，横轴为时间", "t", "T"),
    ]):
        fig.group(f"translate({i * 309} 0)")
        l, b = 35, h * .69
        axes(fig, l, b, 266, h * .35, axis, "y")
        fig.label(4, 20, title, 21, fig.dark, "left", "heading")
        fig.label(4, 42, detail, 15, align="left")
        fig.label(l - 12, b + 17, "O", 17, role="italic")
        width = 200
        fig.polyline([(l + x, b - 29 * math.sin(math.tau * x / width)) for x in range(width + 1)], fig.accent, 2.35)
        y = h - 23
        fig.arrow(l + width / 2, y, l, y, RULE, 1.1)
        fig.arrow(l + width / 2, y, l + width, y, RULE, 1.1)
        fig.label(l + width / 2, h - 4, period, 18, fig.dark, role="italic")
        fig.end()


def axes(fig, left, bottom, right, top, x_label, y_label, x_units="left"):
    fig.arrow(left, bottom, right, bottom, INK, head=7)
    fig.arrow(left, bottom, left, top, INK, head=7)
    fig.label(right + (7 if x_units == "left" else -2), bottom + (5 if x_units == "left" else 21),
              x_label, 21, align=x_units, role="italic")
    fig.label(left + 6, top - 5, y_label, 21, align="left", role="italic")
