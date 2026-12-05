# 绘图源码：选必一 §3.2 图1（给 P 点、竖直箭头和两条波形留出可见间距）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

import math
from art_common import pt, text, vector, viewport
from drawing import RED, RULE
from math_labels import formula

def wave_methods(fig, _):
    with viewport(fig, 600, 186):
        for j, title in enumerate(("甲　平移法", "乙　上下坡法")):
            fig.group(f"translate({303*j} 0)")
            text(fig, 145, 27, title, 9.5, role="heading", color=fig.dark)
            yy = 124
            draw_wave = lambda x, shift=0: yy-37*math.sin(math.tau*(x-shift)/260)
            vector(fig, 18, yy, 278, yy, RULE, size=.65)
            vector(fig, 18, yy, 18, 55, RULE, size=.65)
            formula(fig, 285, yy+2, "x", 8.4)
            xx = range(246)
            if j == 0:
                fig.polyline([(18+x, draw_wave(x, 22)) for x in xx], RULE, pt(fig, .65), "6 4")
            fig.polyline([(18+x, draw_wave(x)) for x in xx], fig.accent, pt(fig, 1.10))
            vector(fig, 135, 56, 183, 56, fig.dark, size=.65)
            text(fig, 160, 47, "传播方向", 8.3, color=fig.dark)
            for x, name, direction in [(43, "P" if j == 0 else "上坡", 1), *(([(110, "下坡", -1)]) if j else [])]:
                y = draw_wave(x)
                fig.circle(18+x, y, 3.6, RED, "#ffffff", pt(fig, .4))
                length = draw_wave(x, 22)-y if j == 0 else direction * 26
                vector(fig, 18+x, y, 18+x, y+length, RED, size=.85)
                text(fig, 7+x if direction > 0 else 27+x, y-9, name, 8.5, color=RED,
                     align="right" if direction > 0 else "left", role="italic" if j == 0 else "body")
            fig.end()
