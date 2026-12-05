# 绘图源码：必修二 §7.2 图2（重排正比符号及 1/3600 分式）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

from art_common import guide, pt, text, vector, viewport
from drawing import RED, RULE
from math_labels import formula

def moon_test(fig, _):
    with viewport(fig, 600, 244):
        fig.circle(103, 121, 65, fig.tint, fig.dark, pt(fig, .85))
        fig.circle(550, 121, 26, "#f1f2f1", RULE, pt(fig, .85))
        guide(fig, 169, 121, 523, 121)
        vector(fig, 103, 12, 103, 52, RED)
        vector(fig, 519, 121, 470, 121, RED)
        formula(fig, 126, 30, "g", 10, color=RED)
        formula(fig, 493, 104, "a", 10, color=RED)
        formula(fig, 536, 32, "a = frac(g, 3600)", 10, color=RED)
        text(fig, 103, 127, "地球", 9.5, color=fig.dark)
        text(fig, 550, 169, "月球", 9)
        formula(fig, 268, 147, "r = 60 R", 9.4)
        text(fig, 384, 153, "（图中未按比例）", 8.6)
        formula(fig, 157, 220, "a prop frac(1, r^2)", 10, color=fig.dark)
        text(fig, 217, 226, "距离变为 60 倍，加速度变为", 8.8, align="left")
        formula(fig, 477, 219, "frac(1, 3600)", 10, color=fig.dark)
