# 绘图源码：必修二 §7.1 图2（重新绘制椭圆、焦点和长轴上的近日点 P、远日点 Q）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

import math
from drawing import INK, RULE

def orbit_focus(fig, _):
    ctr = (300, fig.h * .51)
    rx = 255
    ry = 211
    c = math.sqrt(rx * rx - ry * ry)
    fig.ellipse(*ctr, rx, ry, "none", fig.accent, 4.0)
    fig.line(ctr[0] - rx, ctr[1], ctr[0] + rx, ctr[1], RULE, 2.8, "8 7")
    for nx, mark in [(ctr[0] - rx, "P"), (ctr[0] + rx, "Q")]:
        fig.circle(nx, ctr[1], 7, INK, "none")
        fig.label(nx + (24 if mark == "P" else -26), ctr[1] - 18, mark, 30, role="italic")
    fig.circle(ctr[0] - c, ctr[1], 14, "#c68b46", fig.dark, 2.2)
    fig.label(ctr[0] - c - 8, ctr[1] + 50, "太阳（焦点）", 32, fig.dark, "left")
