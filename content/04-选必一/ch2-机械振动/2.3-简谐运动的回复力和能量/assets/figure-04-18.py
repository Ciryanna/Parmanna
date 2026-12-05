# 绘图源码：选必一 §2.3 图1（甲、乙标题在各自图内居中）
# 公共绘图库位于仓库 tools/figures/（drawing.py / art_common.py / math_labels.py）

from drawing import BLUE, INK
from math_labels import formula

def oscillation_energy(fig, _):
    h = fig.h
    middle = h * .55
    fig.label(147, 23, "甲　回复力与位移成正比且反向", 16, fig.dark, "middle", "heading", max_width=277)
    fig.arrow(16, middle, 278, middle, INK, head=7)
    fig.arrow(132, h - 26, 132, 52, INK, head=7)
    slope = h * .0034
    fig.line(40, middle - (132 - 40) * slope, 247, middle + (247 - 132) * slope, fig.accent, 2.4)
    fig.label(288, middle + 5, "x", 18, role="italic")
    fig.label(132, 44, "F", 18, role="italic")
    formula(fig, 206, middle-33, "F = -k x", 9.2, color=fig.dark)
    fig.label(459, 23, "乙　动能与势能相互转化", 16, fig.dark, "middle", "heading", max_width=280)
    origin, top, half = h - 29, h * .46, 104
    fig.arrow(345, origin, 576, origin, INK, head=7)
    fig.arrow(459, origin, 459, 52, INK, head=7)
    fig.label(585, origin + 5, "x", 18, role="italic")
    fig.label(459, 44, "E", 18, role="italic")
    pts = range(-half, half + 1, 2)
    fig.polyline([(459+x, origin-(origin-top)*(x/half)**2) for x in pts], "#a4632c", 2.3)
    fig.polyline([(459+x, top+(origin-top)*(x/half)**2) for x in pts], BLUE, 2.3)
    fig.line(355, top, 563, top, fig.accent, 1.7, "5 4")
    formula(fig, 513, top-24, "E = E_k + E_p", 8.8, color=fig.dark)
    fig.label(380, origin - 19, "E_p", 19, "#a4632c", role="italic")
    fig.label(516, origin - 22, "E_k", 19, BLUE, role="italic")
