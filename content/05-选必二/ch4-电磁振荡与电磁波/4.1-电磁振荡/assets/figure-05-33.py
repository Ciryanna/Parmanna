# 绘图源码：选必二 §4.1 图1（在同一坐标系重画电荷与电流的相位差，用根号排版周期公式）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

import math
from drawing import INK, RULE
from math_labels import formula

def lc_mode(fig, _):
    h = fig.h
    x0, y0, period, amp = 42, h*.53, 184, h*.25
    fig.arrow(x0, y0, 574, y0, INK, head=7)
    fig.arrow(x0, y0, x0, 24, INK, head=7)
    fig.label(x0 - 1, 16, "q, i", 20, role="italic")
    fig.label(586, y0+5, "t", 20, role="italic")
    for direction, v in [(1, "Q_m"), (-1, "−Q_m")]:
        y = y0-direction*amp
        fig.line(x0, y, 567, y, RULE, 1.3, "4 5")
        fig.label(x0-5, y+4, v, 18, align="right", role="italic")
    orange = "#9d4d20"
    theta = [(x, math.tau * x / period) for x in range(446)]
    fig.polyline([(x0+x, y0-amp*math.cos(a)) for x, a in theta], fig.accent, 2.8)
    fig.polyline([(x0+x, y0+amp*math.sin(a)) for x, a in theta], orange, 2.8, "9 5")
    fig.label(140, 27, "q 与 i 相位差 π/2", 17, INK)
    for x, color, value, dash in [(302, fig.accent, "q", None), (377, orange, "i", "9 5")]:
        fig.line(x, 19, x+28, 19, color, 2.6, dash)
        fig.label(x+35, 24, value, 19, color, "left", "italic")
    fig.label(301, 48, "两条曲线按同一幅值归一化绘制", 15.5, INK, "left")
    fig.arrow(x0, h-30, x0+period, h-30, RULE, 1.35)
    formula(fig, x0+period/2, h-12, "T = 2 pi sqrt(L C)", 8.3, color=fig.dark)
