# 绘图源码：必修二 §5.2 图1（重排右栏文字及船、水、合速度的数学标注）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

from art_common import arc, guide, pt, text, vector, viewport
from drawing import INK, RED, RULE
from math_labels import formula

def river(fig, _):
    with viewport(fig, 600, 221):
        for y, label in ((35, "北岸"), (155, "南岸")):
            fig.line(12, y, 424, y, RULE, pt(fig, .85))
            text(fig, 12, y+(-9 if y < 100 else 18), label, 8.5, align="left")
        ax, ay, bx, by, cx = 98, 138, 52, 65, 144
        guide(fig, bx, by, ax, by)
        guide(fig, cx, ay, ax, by)
        vector(fig, ax, ay, bx, by, INK)
        vector(fig, ax, ay, ax, by, fig.accent)
        vector(fig, ax, ay, cx, ay, RED)
        arc(fig, ax, ay, 26, 26, -122.2, -90, INK, .40)
        for x, y, label, color in [(36, 69, 'v_"船"', INK), (118, 104, 'v_"合"', fig.dark),
                                   (142, 150, 'v_"水"', RED), (91, 109, 'theta', INK)]:
            formula(fig, x, y, label, 8.5, color=color)
        text(fig, 107, 56, "正对岸", 8.4, align="left", color=fig.dark)
        for y in (65, 95, 125):
            for x in (246, 307, 368):
                vector(fig, x, y, x+28, y, fig.accent, size=.65)
        fig.rect(439, 42, 151, 111, fig.tint, fig.accent, pt(fig, .65), 4)
        text(fig, 515, 67, "船头偏向上游", 8.8, color=fig.dark)
        formula(fig, 515, 96, 'v_"船" sin theta = v_"水"', 9.4, max_width=135, color=fig.dark)
        text(fig, 515, 133, "合速度垂直河岸", 8.8, color=fig.dark)
        text(fig, 318, 177, "若不抵消水流，船会被冲向下游", 8.5)
        text(fig, 212, 207, "合运动与分运动同时进行", 8.8)
        formula(fig, 434, 202, 'arrow(v)_"合" = arrow(v)_"船" + arrow(v)_"水"', 9.3)
