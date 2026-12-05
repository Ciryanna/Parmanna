# 绘图源码：选必一 §4.6 图2（并排重画偏振片平行与垂直的结果，区别透光和不透光）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

import math
from art_common import pt, text, vector, viewport
from drawing import BLUE, RED, RULE

def polarization(fig, _):
    """半立体：偏振片画成带透振方向刻线的斜置薄片，光沿水平方向穿过，蓝色双箭头表示振动方向。"""
    with viewport(fig, 600, 447):
        dz = (19, -11)                       # 薄片“进深”方向的斜投影
        hh = 56

        def sheet(cx, cy, vertical):
            pts = [(cx - dz[0], cy - hh - dz[1]), (cx + dz[0], cy - hh + dz[1]),
                   (cx + dz[0], cy + hh + dz[1]), (cx - dz[0], cy + hh - dz[1])]
            fig.polyline(pts, fig.dark, pt(fig, .85), fill=fig.tint)
            for k in range(1, 6):
                f = 2 * k / 6 - 1
                if vertical:                 # 透振方向沿竖直
                    fig.line(cx + dz[0]*f, cy - hh + dz[1]*f, cx + dz[0]*f, cy + hh + dz[1]*f, RULE, pt(fig, .5))
            if not vertical:                 # 透振方向沿进深（与 P 垂直）
                for k in range(1, 7):
                    yy = cy - hh + 2 * hh * k / 7
                    fig.line(cx - dz[0], yy - dz[1], cx + dz[0], yy + dz[1], RULE, pt(fig, .5))

        def pol(x, y, length=34):            # 蓝色双箭头：竖直振动
            vector(fig, x, y, x, y - length, BLUE, size=.85)
            vector(fig, x, y, x, y + length, BLUE, size=.85)

        text(fig, 300, 34, "自然光经 P 成为偏振光", 9.5, role="heading")
        for y, parallel in ((158, True), (346, False)):
            for a in range(0, 180, 22):      # 自然光：各个方向的振动（透视成椭圆分布）
                s, c = math.sin(math.radians(a))*34, math.cos(math.radians(a))*13
                fig.line(71-c, y-s, 71+c, y+s, RULE, pt(fig, .5))
            sheet(213, y, True)
            sheet(408, y, parallel)
            vector(fig, 118, y, 189, y, RULE, size=.65)
            vector(fig, 238, y, 288, y, BLUE, size=.65)
            vector(fig, 328, y, 384, y, BLUE, size=.65)
            pol(300, y, 30)
        vector(fig, 436, 158, 500, 158, BLUE, size=.65)
        pol(530, 158, 30)
        fig.path("M486 333L512 359M486 359L512 333", stroke=RED, width=pt(fig, 1.1))
        text(fig, 71, 88, "自然光", 9)
        text(fig, 213, 76, "P", role="italic")
        text(fig, 307, 84, "偏振光", 9, color=BLUE)
        text(fig, 409, 76, "Q 平行", 9)
        text(fig, 409, 270, "Q 垂直", 9)
        text(fig, 526, 208, "透光（亮）", 9, color=BLUE)
        text(fig, 526, 402, "不透光（暗）", 9, color=RED)
