# 绘图源码：必修二 §8.1 图2（重建斜拉力及水平、竖直分解，重排功的余弦公式）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

from art_common import arc, guide, text, vector, viewport
from drawing import BLUE, INK, RED
from math_labels import formula

def work_projection(fig, _):
    with viewport(fig, 600, 176):
        fig.rect(15, 158, 570, 7, "#e9e9e8", "none")
        fig.line(15, 158, 585, 158, INK)
        fig.rect(66, 112, 98, 46, fig.tint, fig.dark)
        x, y = 115, 129
        for a, b, color in [((x, y), (239, 53), RED), ((x, y), (239, y), BLUE), ((x, y), (x, 53), BLUE)]:
            vector(fig, *a, *b, color)
        guide(fig, 239, 53, 239, y)
        guide(fig, x, 53, 239, 53)
        arc(fig, x, y, 38, 38, -31.5, 0, fig.dark)
        text(fig, 172, 113, "α", 8.5, role="italic")
        text(fig, 250, 55, "F", color=RED, role="italic")
        formula(fig, 206, 147, "F cos alpha", 8.8, color=BLUE)
        formula(fig, 64, 91, "F sin alpha", 8.8, color=BLUE)
        text(fig, 89, 151, "m", role="italic")
        vector(fig, 273, 145, 369, 145, fig.accent)
        text(fig, 319, 134, "位移 l", color=fig.dark)
        text(fig, 480, 152, "光滑水平面", 8, align="left")
        text(fig, 462, 85, "沿位移方向的分力做功", 9, role="heading")
        formula(fig, 467, 113, "W = F l cos alpha", 10, color=fig.dark)
