# 绘图源码：选必一 §2.2 图2（重画简谐运动曲线，分开标出振幅和周期）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

import math
from drawing import INK, RED, RULE

def simple_harmonic(fig, _):
    h = fig.h
    l, b, r = 41, h * .51, 574
    axes(fig, l, b, r, 35, "t", "x")
    amp, period = h * .29, 156
    fig.line(l, b, l, b + amp * 1.12, INK)                      # 纵轴下半段
    for i in (1, 2):                                          # 在 T、2T 处的竖直虚线
        fig.line(l + i * period, b - amp, l + i * period, b, RULE, 1.0, "4 5")
    for sign in [1, -1]:
        fig.line(l, b - amp * sign, r - 15, b - amp * sign, RULE, 1.0, "4 5")
        fig.label(l - 12, b - amp * sign + 5, "A" if sign > 0 else "−A", 19, align="right", role="italic")
    fig.polyline([(l + x, b - amp * math.sin(math.tau * x / period)) for x in range(522)], fig.accent, 2.4)
    for i in [1, 2]:
        x = l + i * period
        fig.label(x + 12, b + 19, "T" if i == 1 else "2T", 18, role="italic")
    y = h - 19
    fig.arrow(l + period / 2, y, l, y, RED, width=1.5)
    fig.arrow(l + period / 2, y, l + period, y, RED, width=1.5)
    fig.label(l + period / 2, h - 3, "T", 16, RED, role="italic")


def axes(fig, left, bottom, right, top, x_label, y_label, x_units="left"):
    fig.arrow(left, bottom, right, bottom, INK, head=7)
    fig.arrow(left, bottom, left, top, INK, head=7)
    fig.label(right + (7 if x_units == "left" else -2), bottom + (5 if x_units == "left" else 21),
              x_label, 21, align=x_units, role="italic")
    fig.label(left + 6, top - 5, y_label, 21, align="left", role="italic")
