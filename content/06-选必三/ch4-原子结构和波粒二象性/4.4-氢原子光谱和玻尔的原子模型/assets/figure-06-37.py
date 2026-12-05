# 绘图源码：选必三 §4.4 图2（保留四条轨道，只标前两条的能量）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

import math
from drawing import RULE
from math_labels import formula

def bohr(fig, _):
    cx, cy = 209, fig.h * .52
    base = min(11, fig.h * .025)
    for n in (1, 2, 3, 4):
        fig.circle(cx, cy, base*n*n, "none", fig.accent if n < 3 else fig.mid,
                   fig.line_width * (1.3 if n < 3 else .65))
    fig.circle(cx, cy, base*.40, fig.dark, "none")
    for n, angle, label, yy in [
        (1, -56, 'E_1 = -13.6 thin "eV"', cy-146),
        (2, -15, 'E_2 = -3.4 thin "eV"', cy-64),
    ]:
        theta = math.radians(angle)
        r = base*n*n
        x, y = cx+r*math.cos(theta), cy+r*math.sin(theta)
        fig.path(f"M{x} {y}L397 {yy}H413", stroke=RULE, width=fig.line_width*.62)
        fig.circle(x, y, 3.5, fig.accent, "none")
        formula(fig, 425, yy, label, 8.6, align="left", max_width=172, color=fig.dark)
