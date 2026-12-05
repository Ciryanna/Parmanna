# 绘图源码：选必一 §1.1 图2（重画速度相反的两组动量矢量，同排显示速度与动量）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

from drawing import BLUE

def momentum(fig, _):
    h = fig.h
    y = h * .53
    for i in range(2):
        sign = 1 if i == 0 else -1
        center = 59 if i == 0 else 542
        fig.label(30 if i == 0 else 330, 29, "甲" if i == 0 else "乙", 24, fig.dark, "left", "heading")
        fig.circle(center, y, 19, fig.tint, BLUE, 2.2)
        fig.label(center, y + 6, "m", 23, BLUE, role="italic")
        start, end = center + sign * 26, center + sign * 166
        fig.arrow(start, y, end, y, BLUE, width=2.6, head=10)
        fig.arrow(start, y - 42, end, y - 42, fig.accent, width=2.6, head=10)
        fig.label((start + end) / 2, y + 24, "v" if i == 0 else "v′", 23, BLUE, role="italic")
        fig.label((start + end) / 2, y - 51, "p = mv" if i == 0 else "p′ = mv′", 23, fig.dark, role="italic")
    fig.label(300, h - 12, "速率相同、方向相反：|p| = |p′|，动量不同（矢量）", 21, fig.dark, max_width=570)
