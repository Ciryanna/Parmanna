# 绘图源码：选必三 §1.3 图2（重画气体分子及器壁，突出壁面附近的碰撞区域）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

import math
from art_common import arc, pt, text, vector, viewport
from drawing import RED

def molecular_pressure(fig, _):
    with viewport(fig, 600, 489):
        fig.path("M521 54H54V415H521", stroke=fig.dark, width=pt(fig, 1.1))
        fig.rect(401, 55, 28, 359, "#e1e6e8", fig.dark, pt(fig, .85))
        for x, y, u, v in [(108,114,155,111),(120,228,181,203),(106,348,161,383),
                           (242,314,278,360),(243,145,291,104),(283,240,227,235)]:
            fig.circle(x, y, 13, "#f5dfc1", "#ae744b", pt(fig, .65))
            p = math.atan2(v-y, u-x)
            vector(fig, x+17*math.cos(p), y+17*math.sin(p), u, v, fig.dark, size=.65)
        fig.circle(380, 228, 13, "#f5dfc1", "#ae744b", pt(fig, .65))
        vector(fig, 395, 228, 475, 228, RED, size=.85)
        arc(fig, 388, 229, 79, 97, 0, 360, fig.accent, .40, dash="7 6")
        text(fig, 290, 468, "甲", 9.5, role="heading")
