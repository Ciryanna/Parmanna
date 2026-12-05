# 绘图源码：必修一 §3.4 图2（用统一矢量箭头重画两种合力作图，合力计算用带根号的公式排版）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

from drawing import INK, RED, RULE
from math_labels import formula

def vector_sum(fig, _):
    h = fig.h
    p0, p1, p2, p3 = (44, 185), (180, 149), (140, 89), (276, 53)
    fig.polyline([p0, p1, p3, p2], "none", fill=fig.tint)
    for start, end in [(p1, p3), (p2, p3)]:
        fig.line(*start, *end, RULE, 1.3, "5 4")
    for start, end, color in [(p0, p1, fig.accent), (p0, p2, fig.accent), (p0, p3, RED),
                              ((347, 182), (445, 182), fig.accent), ((445, 182), (510, 108), fig.accent),
                              ((347, 182), (510, 108), RED)]:
        fig.arrow(*start, *end, color, 3.1, 12)
    for x, y, v, color in [(124, 199, "F_1", fig.dark), (66, 120, "F_2", fig.dark),
                            (284, 50, "F", RED), (398, 216, "F_1", fig.dark),
                            (495, 162, "F_2", fig.dark), (421, 128, "F", RED)]:
        fig.label(x, y, v, 20, color, role="italic")
        fig.arrow(x-7, y-18, x+6, y-18, color, 0.9, 4)
    fig.label(35, 199, "O", 18, role="italic")
    fig.label(337, 199, "O", 18, role="italic")
    fig.path("M61.7 167.2 A25 25 0 0 1 68.2 178.6", stroke=RULE, width=1.2)
    fig.label(45, 161, "θ", 18, role="italic")
    fig.label(6, 22, "甲　平行四边形定则", 18, fig.dark, "left", "heading")
    fig.label(333, 22, "乙　三角形定则（首尾相接）", 18, fig.dark, "left", "heading", max_width=260)
    baseline = h - 13
    formula(fig, 12, baseline-4, "F = sqrt(F_1^2 + F_2^2 + 2 F_1 F_2 cos theta)", 9.1,
            align="left", max_width=275)
    fig.label(326, baseline, "两分力首尾相接，合力由起点指向终点", 16, INK,
              "left", max_width=269)
