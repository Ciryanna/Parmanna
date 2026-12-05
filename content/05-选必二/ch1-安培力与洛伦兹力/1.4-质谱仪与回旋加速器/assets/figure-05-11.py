# 绘图源码：选必二 §1.4 图2（按正文的正离子与向右偏转校正磁场符号，磁场垂直纸面向外）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

import math
from art_common import guide, pt, text, vector, viewport
from drawing import BLUE, INK, RED

def mass_analyzer(fig, _):
    with viewport(fig, 600, 355):
        fig.rect(219, 36, 348, 89, "#e6edf5", "none")
        for x in range(245, 554, 50):
            for y in (59, 101):
                fig.circle(x, y, 3, BLUE, "none")
        fig.line(219, 125, 567, 125, INK)
        text(fig, 392, 21, "匀强磁场 B（垂直纸面向外）", 9, role="heading")
        fig.path("M32 271H157A94 94 0 0 0 251 177V125"
                 "A68 68 0 0 1 387 125V158", stroke=RED, width=pt(fig, 1.10))
        fig.path("M157 251A74 74 0 0 0 231 177H272A115 115 0 0 1 157 292Z",
                 stroke=fig.dark, width=pt(fig, .85))
        fig.circle(32, 271, 7, RED, "none")
        for x, s in [(70, "+"), (116, "−")]:
            fig.line(x, 244, x, 262, INK)
            fig.line(x, 280, x, 299, INK)
            text(fig, x, 319, s, 9)
        guide(fig, 157, 177, 223, 243)
        guide(fig, 319, 125, 319, 58, fig.dark)
        for angle in (35, 58, 77):
            a = math.radians(angle)
            vector(fig, 157+110*math.cos(a), 177+110*math.sin(a),
                   157+75*math.cos(a), 177+75*math.sin(a), BLUE, size=.65)
        vector(fig, 70, 271, 94, 271, RED, size=.85)
        vector(fig, 251, 174, 251, 146, RED, size=.85)
        vector(fig, 387, 130, 387, 154, RED, size=.85)
        fig.rect(366, 158, 42, 17, fig.mid, fig.dark)
        for x, y, s in [(44, 235, "离子源"), (85, 348, "加速电压 U"), (251, 318, "径向电场 E"),
                        (294, 152, "进入磁场"), (422, 192, "收集器")]:
            text(fig, x, y, s, 8.6)
        text(fig, 333, 101, "d", 9, role="italic")
        text(fig, 175, 203, "R", 9, role="italic")
