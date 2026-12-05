# 绘图源码：必修三 §9.4 图1（分开电荷符号、导体边框与电场箭头）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

from art_common import guide, pt, text, vector, viewport
from drawing import BLUE, RED, RULE
from math_labels import formula

def conductor_screen(fig, _):
    with viewport(fig, 600, 222):
        xl, xr, left, right = 15, 585, 199, 401
        fig.line(xl, 43, xl, 176, BLUE, pt(fig, 1.10))
        fig.line(xr, 43, xr, 176, BLUE, pt(fig, 1.10))
        formula(fig, xl, 26, "+", 12, color=RED)
        formula(fig, xr, 26, "-", 12, color=BLUE)
        fig.rect(left, 54, right-left, 111, fig.tint, fig.dark, pt(fig, .85))
        for y in (73, 109, 146):
            vector(fig, 40, y, left-6, y, RULE, size=.65)
            vector(fig, right+7, y, 557, y, RULE, size=.65)
            guide(fig, left+25, y, right-25, y)
            vector(fig, right-28, y+8, left+28, y+8, RED, size=.85)
        for y in (67, 97, 127, 155):
            formula(fig, left+10, y, "-", 8.8, color=BLUE)
            formula(fig, right-10, y, "+", 8.8, color=RED)
        formula(fig, 82, 24, "E_0", 9.5)
        vector(fig, 58, 38, 106, 38, "#7d8789", size=.85)
        text(fig, 114, 36, "外电场", 8.7, align="left")
        formula(fig, 273, 24, "E′", 9.5, color=RED)
        vector(fig, 300, 38, 248, 38, RED, size=.85)
        text(fig, 308, 36, "感应电场", 8.7, align="left", color=RED)
        formula(fig, 179, 202, "E_0 + E′ = 0", 10.3, color=fig.dark)
        text(fig, 258, 208, "导体内部合场强为零", 9, align="left")
