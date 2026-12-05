# 绘图源码：必修三 §10.5 图2（独立留出公式区，重新排版加速能量关系）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

from art_common import pt, text, vector, viewport
from drawing import BLUE, INK, RED, RULE
from math_labels import formula

def electron_beam(fig, _):
    with viewport(fig, 600, 245):
        for xx in (26, 110):
            fig.path(f"M{xx} 59V107M{xx} 130V179", stroke=RULE, width=pt(fig, .85))
        fig.rect(220, 78, 190, 8, BLUE, "none")
        fig.rect(220, 165, 190, 8, RED, "none")
        fig.line(560, 40, 560, 189, INK, pt(fig, 1.10))
        vector(fig, 38, 119, 102, 119, fig.accent)
        vector(fig, 119, 119, 212, 119, fig.accent)
        fig.path("M220 119Q315 119 410 88L560 40", stroke=fig.accent, width=pt(fig, 1.10))
        fig.circle(560, 40, 4.7, fig.accent, "#ffffff", pt(fig, .40))
        formula(fig, 73, 65, "U_1", 9.5)
        formula(fig, 286, 45, "U_2", 9.5)
        text(fig, 310, 51, "（偏转电压）", 8.6, align="left")
        formula(fig, 237, 65, "+", 9, color=BLUE)
        formula(fig, 237, 186, "-", 9, color=RED)
        text(fig, 63, 148, "电子", 8.5, color=fig.dark)
        text(fig, 45, 220, "加速", 8.8)
        formula(fig, 83, 213, "q U_1 = frac(1, 2) m v_0^2", 10.5, align="left", max_width=130, color=fig.dark)
        text(fig, 346, 220, "偏转区内为类平抛运动", 8.8)
        text(fig, 553, 219, "荧光屏", 8.8)
