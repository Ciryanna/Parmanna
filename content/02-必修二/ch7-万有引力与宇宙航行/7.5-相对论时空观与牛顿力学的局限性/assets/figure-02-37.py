# 绘图源码：必修二 §7.5 图2（甲图用一条双向直线，乙图按原图画上二下三的五个镜面位置与两次完整往返）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

from art_common import dimension, pt, text, vector, viewport
from drawing import BLUE, RED
from math_labels import formula

def light_clock(fig, _):
    with viewport(fig, 600, 251):
        text(fig, 109, 21, "甲　光钟静止", 9.5, role="heading", color=fig.dark)
        text(fig, 416, 21, "乙　光钟随车向右运动", 9.5, role="heading", color=fig.dark)
        fig.line(220, 15, 220, 231, fig.mid, pt(fig, .40))
        top, bottom = 64, 149
        for y in (top, bottom):
            fig.rect(44, y-2, 82, 5, fig.dark, "none")
        dimension(fig, 85, top+5, 85, bottom-5, RED)
        text(fig, 109, 112, "光", 8.5, color=RED)
        dimension(fig, 151, top, 151, bottom)
        formula(fig, 162, 105, "d", 9.5)
        mirrors = [(258, bottom), (329, top), (400, bottom), (471, top), (542, bottom)]
        for x, y in mirrors:
            fig.rect(x-24, y-2, 48, 5, fig.dark, "none")
        for (x, y), (u, v) in zip(mirrors, mirrors[1:]):
            fig.line(x, y, u, v, RED, pt(fig, 1.10))
            vector(fig, x+(u-x)*.31, y+(v-y)*.31,
                   x+(u-x)*.57, y+(v-y)*.57, RED, size=1.10)
        vector(fig, 257, 170, 541, 170, BLUE, size=.65)
        formula(fig, 400, 183, "v", 8.7, color=BLUE)
        formula(fig, 109, 215, "Delta t_0 = frac(2 d, c)", 10.6)
        formula(fig, 415, 218, "Delta t = frac(Delta t_0, sqrt(1 - frac(v^2, c^2)))", 9.8)
