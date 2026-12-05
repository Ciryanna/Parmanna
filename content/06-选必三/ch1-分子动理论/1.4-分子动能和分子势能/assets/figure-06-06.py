# 绘图源码：选必三 §1.4 图1（分开刻度、坐标单位和斥力、引力说明）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

from art_common import axis, guide, pt, text, viewport
from drawing import INK
from math_labels import formula

def molecular_potential(fig, _):
    with viewport(fig, 600, 431):
        l, x_end, y0, m = 52, 570, 193, 37
        axis(fig, l, y0, x_end, 55)
        fig.line(l, y0, l, 405, INK)
        formula(fig, l+2, 30, 'E_"p" "/" (10^(-26) thin "J")', 9, align="left")
        formula(fig, x_end-2, 147, 'r "/" (10^(-10) thin "m")', 8.7, align="right")
        for i in range(1, 5):
            x = l+100*i
            fig.line(x, y0-7, x, y0, INK)
            text(fig, x, y0-13, str(i), 8.2)
        for e in (0, -2, -4):
            y = y0-m*e
            fig.line(l, y, l+7, y, INK)
            text(fig, l-8, y+6, str(e).replace("-", "−"), 8.2, align="right")
        r0, depth = 2.58, 4.4
        curve = []
        for k in range(211):
            r = 2.19+k*.0124
            z = (r0/r)**6
            y = y0-m*depth*(z*z-2*z)
            if y > 51:
                curve.append((l+100*r, y))
        fig.polyline(curve, fig.accent, pt(fig, 1.10))
        low_x, low_y = l+100*r0, y0+m*depth
        guide(fig, l, low_y, low_x, low_y)
        guide(fig, low_x, 157, low_x, low_y)
        formula(fig, low_x, 143, "r_0", 9)
        for x, y, condition, effect in [(372, 86, "r < r_0", "斥力"), (442, 302, "r > r_0", "引力")]:
            formula(fig, x, y, condition, 9, align="right")
            text(fig, x+16, y+6, effect, 8.7, align="left")
        formula(fig, 358, 382, 'E_("p,min") = -4.4', 9.3, align="left", color=fig.dark)
