# 绘图源码：选必三 §4.3 图1（重画金箔散射实验，区分直穿、大角度偏转和返回的路径）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

from art_common import pt, text, vector, viewport
from drawing import INK, RED

def rutherford(fig, _):
    with viewport(fig, 600, 371):
        fig.rect(27, 125, 74, 124, "#d7dfe3", fig.dark, pt(fig, .85))
        fig.path("M101 151L120 181L101 212Z", fig.dark, "none")
        fig.rect(300, 67, 8, 228, "#e5bd79", "#a66b35", pt(fig, .65))
        fig.circle(304, 183, 6, RED, "none")
        for xx, yy in [(535, 100), (553, 183), (535, 267)]:
            vector(fig, 115, 183, xx, yy, INK, size=.65)
        fig.path("M120 168H249C278 168 296 151 294 132C292 110 273 96 249 81"
                 "M120 198H249C278 198 296 215 294 234C292 256 273 270 249 285",
                 stroke=RED, width=pt(fig, 1.10))
        vector(fig, 268, 93, 249, 81, RED, size=.85)
        vector(fig, 268, 273, 249, 285, RED, size=.85)
        text(fig, 194, 139, "α 粒子束", 9)
        text(fig, 327, 50, "金箔", 9, color="#8a5e31")
        text(fig, 365, 216, "原子核", 9, color=RED)
        text(fig, 73, 295, "放射源", 9)
