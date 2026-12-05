# 绘图源码：选必二 §2.1 图2（重画磁极靠近和远离时的线圈俯视图，明确点、叉与环流方向）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

from art_common import arc, pt, text, vector, viewport
from drawing import BLUE, RED

def lenz_ring(fig, _):
    with viewport(fig, 600, 294):
        text(fig, 300, 29, "× 向里，· 向外", 9, role="heading")
        for x, outward, mark in [(154, False, "甲　N 极靠近"), (447, True, "乙　N 极远离")]:
            y, r = 120, 67
            fig.circle(x, y, r, "none", fig.dark, pt(fig, .85))
            for angle in (-135, -45, 45, 135):
                start = angle + (24 if outward else -24)
                arc(fig, x, y, r, r, start, angle, RED, .85, arrow=True)
            text(fig, x, 129, "·" if outward else "×", 14, color=BLUE)
            fig.circle(x, 223, 17, "#f4ddd6", RED)
            text(fig, x, 231, "N", 9, color=RED)
            vector(fig, x, 192 if outward else 202, x, 201 if outward else 184, fig.accent, size=.65)
            text(fig, x, 280, mark, 9)
