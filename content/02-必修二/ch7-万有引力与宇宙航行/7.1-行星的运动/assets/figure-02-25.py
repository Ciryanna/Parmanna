# 绘图源码：必修二 §7.1 图3（重画椭圆及三个位置的焦半径和切向速度矢量）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

import math
from art_common import pt, text, vector, viewport
from drawing import RED, RULE

def kepler_velocity(fig, _):
    with viewport(fig, 600, 434):
        cx, cy, a, b = 298, 229, 231, 161
        f = cx - math.sqrt(a*a - b*b)
        fig.ellipse(cx, cy, a, b, "none", fig.dark, pt(fig, .85))
        fig.line(cx-a, cy, cx+a, cy, RULE)
        fig.line(f, cy, cx, cy-b, RULE)
        for x, y, u, v, name, tx, ty in [
            (cx+a, cy, cx+a, cy-67, "v_1", 556, 173),
            (cx-a, cy, cx-a, cy+129, "v_2", 94, 385),
            (cx, cy-b, cx-105, cy-b, "v_3", 190, 50),
        ]:
            vector(fig, x, y, u, v, RED)
            text(fig, tx, ty, name, color=RED, role="italic")
        fig.circle(f, cy, 14, "#efb76a", "#a05e2b")
        text(fig, f, 281, "太阳", role="heading")
        for x, y, name in [(367, 218, "r_1"), (95, 211, "r_2"), (243, 153, "r_3")]:
            text(fig, x, y, name, role="italic")
