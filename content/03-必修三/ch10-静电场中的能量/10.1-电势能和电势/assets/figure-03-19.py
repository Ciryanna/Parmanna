# 绘图源码：必修三 §10.1 图2（用必修三紫色表现带电小球）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

from art_common import pt, text, vector, viewport
from drawing import BLUE, INK, RED, RULE
from math_labels import formula

def electric_path(fig, _):
    with viewport(fig, 600, 225):
        is_work = fig.row["id"] == "03-19"
        field_left, field_right = (36, 558) if is_work else (45, 555)
        for y in (42, 110, 178):
            vector(fig, field_left, y, field_right, y, RULE, size=.65)
        formula(fig, 60 if is_work else 533, 22, "E", 9.8)
        if is_work:
            a, b, m = (133, 163), (369, 57), (369, 163)
            vector(fig, a[0]+10, a[1]-4, b[0]-9, b[1]+5, fig.accent)
            fig.path("M140 156Q246 47 356 57", stroke=RULE, width=pt(fig, .65), dash="6 4")
            vector(fig, 315, 57, 351, 56, RULE, size=.65, dash="6 4")
            fig.path("M145 163H368V68", stroke=RULE, width=pt(fig, .65), dash="6 4")
            vector(fig, 369, 154, 369, 68, RULE, size=.65, dash="6 4")
            for x, y, s in [(255, 200, "路径 2"), (182, 90, "路径 3"), (466, 25, "电场线")]:
                text(fig, x, y, s, 8.6)
            fig.label(272, 138, "路径 1", pt(fig, 8.6), INK, rotate=-24)
            for (x, y), label, dx, dy in [(a, "A", -21, 0), (b, "B", 19, 0), (m, "M", 22, 0)]:
                fig.circle(x, y, 7, fig.accent, "none")
                formula(fig, x+dx, y+dy, label, 10)
        else:
            for x in (27, 574):
                fig.line(x, 24, x, 200, fig.dark, pt(fig, 1.10))
            formula(fig, 10, 112, "+", 11, color=RED)
            formula(fig, 590, 112, "-", 11, color=BLUE)
            vector(fig, 150, 82, 449, 142, fig.accent)
            text(fig, 305, 95, "位移", 9.1, color=fig.dark)
            for x, y, label, dx in [(139, 80, "A", -23), (461, 144, "B", 23)]:
                fig.circle(x, y, 8, fig.accent, "none")
                formula(fig, x+dx, y, label, 10)
