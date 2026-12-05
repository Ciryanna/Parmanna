# 绘图源码：必修一 §4.3 图5（重建同顶、同底和双圆三种等时圆，分别标出圆心及弦）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

import math
from drawing import INK, RULE

def same_time_circles(fig, _):
    h = fig.h
    x1, x2, x3 = 84, 304, 514
    cy, r = 146, 78
    for x in [x1, x2]:
        fig.circle(x, cy, r, "none", fig.accent, 2.3)
        fig.line(x, cy-r, x, cy+r, RULE, 1.4, "4 4")
        fig.circle(x, cy, 3, fig.accent, "none")
        side = -1 if x == x1 else 1
        fig.label(x + side*16, cy+7, "O", 22, role="italic")
        fig.label(x + side*16, cy+43, "R", 22, role="italic")
        fig.label(x, h-8, "甲" if x == x1 else "乙", 20, fig.dark, role="heading")
    for i, angle in enumerate([68, 47, 23], 1):
        a = math.radians(angle)
        x, y = x1+r*math.cos(a), cy+r*math.sin(a)
        fig.line(x1, cy-r, x, y, INK, 1.7)
        fig.label(x+9, y+12, str(i), 21)
    for i, angle in enumerate([-151, -173, 164], 1):
        a = math.radians(angle)
        x, y = x2+r*math.cos(a), cy+r*math.sin(a)
        fig.line(x2, cy+r, x, y, INK, 1.7)
        fig.label(x-12, y+6, str(i), 21)
    tangent, top_r, bottom_r = 98, 43, 73
    for cy2, rr, index, side in [(tangent-top_r, top_r, "1", -1), (tangent+bottom_r, bottom_r, "2", 1)]:
        fig.circle(x3, cy2, rr, "none", fig.accent, 2.2)
        fig.circle(x3, cy2, 3, fig.accent, "none")
        fig.label(x3+side*18, cy2+6, f"O_{index}", 21, role="italic")
        fig.label(x3+side*18, cy2+(44 if side>0 else -18), f"R_{index}", 21, role="italic")
    fig.line(x3, tangent - 2*top_r, x3, tangent + 2*bottom_r, RULE, 1.4, "4 4")
    fig.circle(x3, tangent, 3, fig.accent, "none")
    for i, angle in enumerate([60, 34, 10], 1):
        a = math.radians(angle)
        u, v = math.sin(a), math.cos(a)
        x, y = x3 - 2*bottom_r*u*v, tangent + 2*bottom_r*v*v
        fig.line(x3 + 2*top_r*u*v, tangent - 2*top_r*v*v, x, y, INK, 1.7)
        fig.label(x-13, y+8, str(i), 21)
    fig.label(x3, h-8, "丙", 20, fig.dark, role="heading")
