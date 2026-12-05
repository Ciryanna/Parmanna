# 绘图源码：必修二 §8.4 图1（重画悬点、细绳、摆球及摆角，标明摆球最低位置）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

import math
import numpy as np
from drawing import INK, RULE

def pendulum(fig, _):
    h = fig.h
    x, y, l, theta = 207, 48, h * .54, math.radians(38)
    bx, by = x + l * math.sin(theta), y + l * math.cos(theta)
    fig.rect(59, y - 7, 464, 13, fig.tint, INK, 2.2)
    for xx in range(69, 520, 19):
        fig.line(xx - 11, y - 23, xx, y - 9, RULE, 1.2)
    fig.line(x, y, x, y + l, RULE, 2.0, "5 6")
    coords = [(x + l * math.sin(a), y + l * math.cos(a)) for a in
              np.linspace(-math.radians(42), theta, 120)]
    fig.polyline(coords, RULE, 2, "6 5")
    fig.line(x, y, bx, by, fig.accent, 3)
    fig.circle(x, y, 4, INK, "none")
    fig.circle(bx, by, 16, fig.mid, fig.accent, 2.8)
    fig.circle(bx, by, 4, fig.accent, "none")
    fig.arrow(bx, by + 8, bx, h - 40, INK, 3, 14)
    rad = 68
    fig.path(f"M{x} {y+rad} A{rad} {rad} 0 0 0 {x+rad*math.sin(theta):.4f} {y+rad*math.cos(theta):.4f}",
             stroke=fig.accent, width=1.7)
    for xx, yy, value in [(x - 22, y + 47, "O"), (x + 25, y + 94, "θ"),
                          ((x + bx) / 2 + 29, (y + by) / 2, "l"), (bx + 40, h - 26, "mg")]:
        fig.label(xx, yy, value, 29, fig.dark, role="italic")
    fig.circle(x, y + l, 4, "#ffffff", RULE, 1.4)
    fig.line(x - 61, y + l + 25, x - 8, y + l + 3, RULE, 1.5)
    fig.label(x - 88, y + l + 64, "最低点", 26)
